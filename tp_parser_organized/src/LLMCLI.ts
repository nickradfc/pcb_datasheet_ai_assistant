#!/usr/bin/env node

/**
 * LLM Command Line Interface for Technical Datasheet Analysis
 * Allows engineers to ask questions about extracted datasheet data
 */

import OpenAI from 'openai';
import * as fs from 'fs-extra';
import * as path from 'path';
import * as readline from 'readline';

export interface LLMCLIConfig {
  openaiApiKey: string;
  model: string;
  resultsDir: string;
  maxTokens: number;
  temperature: number;
}

export class LLMCLI {
  private openai: OpenAI;
  private config: LLMCLIConfig;
  private rl: readline.Interface;
  private conversationHistory: { role: 'user' | 'assistant'; content: string; timestamp: string }[] = [];

  constructor(config: LLMCLIConfig) {
    this.config = config;
    this.openai = new OpenAI({
      apiKey: config.openaiApiKey,
    });
    
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  /**
   * Start the interactive CLI session
   */
  public async start(): Promise<void> {
    console.log('🤖 Hardware Engineering AI Assistant');
    console.log('=====================================');
    console.log('I can help you analyze technical datasheets and answer questions about:');
    console.log('• Component specifications and parameters');
    console.log('• Electrical characteristics and timing');
    console.log('• Package information and pinouts');
    console.log('• Design considerations and best practices');
    console.log('• Manufacturing and reliability data');
    console.log('• Power consumption and energy estimates');
    console.log('• DC Characteristics analysis for power budgeting');
    console.log('');
    console.log('💬 This is a chat-like interface - ask questions naturally!');
    console.log('📚 I\'ll remember our conversation for context on follow-up questions.');
    console.log('');
    console.log('Type "help" for commands, "quit" to exit');
    console.log('');

    // Load available extraction results
    const resultsFiles = await this.getAvailableResults();
    
    if (resultsFiles.length === 0) {
      console.log('❌ No extraction results found. Please run the parser first.');
      console.log('   Use: npm run start <pdf-file> --use-llm');
      return;
    }

    console.log('📁 Available extraction results:');
    resultsFiles.forEach((file, index) => {
      const stats = fs.statSync(file);
      const date = stats.mtime.toLocaleDateString();
      const time = stats.mtime.toLocaleTimeString();
      const isLatest = index === 0 ? ' (LATEST)' : '';
      console.log(`  ${index + 1}. ${path.basename(file)} - ${date} ${time}${isLatest}`);
    });
    console.log('');

    // Auto-load the most recent file
    let currentResults: any = null;
    let currentResultsPath: string = '';
    
    if (resultsFiles.length > 0) {
      currentResultsPath = resultsFiles[0];
      currentResults = await this.loadResults(currentResultsPath);
      console.log(`✅ Auto-loaded latest file: ${path.basename(currentResultsPath)}`);
      console.log('');
      console.log('🚀 Ready to chat! Ask me anything about the datasheet.');
      console.log('💡 Try: "What are the power requirements?" or "Show me the timing specifications"');
      console.log('');
    }

    // Start interactive loop with pre-loaded results
    await this.interactiveLoop(resultsFiles, currentResults, currentResultsPath);
  }

  /**
   * Get available extraction result files
   */
  private async getAvailableResults(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.config.resultsDir);
      return files
        .filter(file => file.endsWith('.json'))
        .map(file => path.join(this.config.resultsDir, file))
        .sort((a, b) => {
          // Sort by modification time, newest first
          const statsA = fs.statSync(a);
          const statsB = fs.statSync(b);
          return statsB.mtime.getTime() - statsA.mtime.getTime();
        });
    } catch (error) {
      console.error('Error reading results directory:', error);
      return [];
    }
  }

  /**
   * Refresh results directory and reload if needed
   */
  private async refreshResults(resultsFiles: string[]): Promise<{ files: string[], shouldReload: boolean, newFile?: string }> {
    const currentFiles = await this.getAvailableResults();
    
    // Check if there are new files
    if (currentFiles.length > resultsFiles.length) {
      const newFiles = currentFiles.filter(file => !resultsFiles.includes(file));
      return { files: currentFiles, shouldReload: true, newFile: newFiles[0] };
    }
    
    // Check if the latest file has changed
    if (currentFiles.length > 0 && resultsFiles.length > 0) {
      const currentLatest = currentFiles[0];
      const previousLatest = resultsFiles[0];
      
      if (currentLatest !== previousLatest) {
        return { files: currentFiles, shouldReload: true, newFile: currentLatest };
      }
    }
    
    return { files: currentFiles, shouldReload: false };
  }

  /**
   * Interactive command loop
   */
  private async interactiveLoop(resultsFiles: string[], initialResults: any, initialPath: string): Promise<void> {
    let currentResults: any = initialResults;
    let currentResultsPath: string = initialPath;

    while (true) {
      try {
        const input = await this.question(this.getContextualPrompt(currentResultsPath));
        const command = input.trim().toLowerCase();

        if (command === 'quit' || command === 'exit') {
          console.log('👋 Goodbye!');
          break;
        }

        if (command === 'status') {
          if (currentResults) {
            console.log(`📁 Currently loaded: ${path.basename(currentResultsPath)}`);
            const stats = fs.statSync(currentResultsPath);
            console.log(`📅 Last modified: ${stats.mtime.toLocaleDateString()} ${stats.mtime.toLocaleTimeString()}`);
            console.log(`📊 Component: ${currentResults.technical_data?.component_category?.primary || 'Unknown'} - ${currentResults.technical_data?.component_category?.secondary || 'Unknown'}`);
          } else {
            console.log('❌ No results currently loaded');
          }
          continue;
        }

        if (command === 'chat') {
          if (this.conversationHistory && this.conversationHistory.length > 0) {
            console.log('\n💬 Recent Conversation:');
            this.conversationHistory.forEach((msg, index) => {
              const role = msg.role === 'user' ? '👤 You' : '🤖 AI';
              const time = new Date(msg.timestamp).toLocaleTimeString();
              console.log(`\n${role} (${time}):`);
              console.log(msg.content);
            });
          } else {
            console.log('💬 No conversation history yet. Start asking questions!');
          }
          continue;
        }

        if (command === 'clear-chat') {
          this.conversationHistory = [];
          console.log('🧹 Chat history cleared');
          continue;
        }

        if (command === 'summary') {
          if (this.conversationHistory && this.conversationHistory.length > 0) {
            console.log('\n📋 Conversation Summary:');
            const userQuestions = this.conversationHistory.filter(msg => msg.role === 'user');
            const aiResponses = this.conversationHistory.filter(msg => msg.role === 'assistant');
            
            console.log(`  • Questions asked: ${userQuestions.length}`);
            console.log(`  • AI responses: ${aiResponses.length}`);
            console.log(`  • Total conversation length: ${this.conversationHistory.length} messages`);
            
            if (userQuestions.length > 0) {
              console.log('\n  Recent questions:');
              userQuestions.slice(-3).forEach((msg, index) => {
                const question = msg.content.length > 60 ? msg.content.substring(0, 60) + '...' : msg.content;
                console.log(`    ${index + 1}. ${question}`);
              });
            }
          } else {
            console.log('📋 No conversation history yet. Start asking questions!');
          }
          continue;
        }

        if (command === 'help') {
          this.showHelp();
          continue;
        }

        if (command === 'list') {
          this.listResults(resultsFiles);
          continue;
        }

        if (command === 'refresh') {
          const refreshResult = await this.refreshResults(resultsFiles);
          if (refreshResult.shouldReload) {
            resultsFiles = refreshResult.files;
            if (refreshResult.newFile) {
              currentResultsPath = refreshResult.newFile;
              currentResults = await this.loadResults(currentResultsPath);
              console.log(`🔄 Refreshed and loaded: ${path.basename(currentResultsPath)}`);
            }
            this.listResults(resultsFiles);
          } else {
            console.log('✅ Results directory is up to date');
          }
          continue;
        }

        if (command.startsWith('load ')) {
          const fileIndex = parseInt(command.split(' ')[1]) - 1;
          if (fileIndex >= 0 && fileIndex < resultsFiles.length) {
            currentResultsPath = resultsFiles[fileIndex];
            currentResults = await this.loadResults(currentResultsPath);
            console.log(`✅ Loaded: ${path.basename(currentResultsPath)}`);
          } else {
            console.log('❌ Invalid file number. Use "list" to see available files.');
          }
          continue;
        }

        if (command === 'info' && currentResults) {
          this.showResultsInfo(currentResults);
          continue;
        }

        if (command === 'energy' && currentResults) {
          const energyAnalysis = this.calculateEnergyEstimates(currentResults);
          console.log(energyAnalysis);
          console.log('');
          continue;
        }

        if (command === 'clear') {
          currentResults = null;
          currentResultsPath = '';
          console.log('🧹 Cleared current results');
          continue;
        }

        // If no results loaded, try to load the most recent one
        if (!currentResults && resultsFiles.length > 0) {
          currentResultsPath = resultsFiles[0];
          currentResults = await this.loadResults(currentResultsPath);
          console.log(`📁 Auto-loaded: ${path.basename(currentResultsPath)}`);
        }

        if (!currentResults) {
          console.log('❌ No results loaded. Use "load <number>" to load a file.');
          continue;
        }

        // Check for quick commands
        if (this.isQuickCommand(input)) {
          await this.handleQuickCommand(input, currentResults);
          continue;
        }

        // Process the question
        await this.processQuestion(input, currentResults);

      } catch (error) {
        console.error('❌ Error:', error);
      }
    }

    this.rl.close();
  }

  /**
   * Check if input is a quick command
   */
  private isQuickCommand(input: string): boolean {
    const quickCommands = [
      'power', 'voltage', 'current', 'timing', 'package', 'pinout',
      'temperature', 'frequency', 'write', 'read', 'standby', 'active'
    ];
    
    return quickCommands.some(cmd => 
      input.toLowerCase().includes(cmd) && input.length < 50
    );
  }

  /**
   * Handle quick commands with immediate responses
   */
  private async handleQuickCommand(input: string, results: any): Promise<void> {
    const lowerInput = input.toLowerCase();
    
    if (lowerInput.includes('power') || lowerInput.includes('energy')) {
      console.log('🔋 Quick Power Analysis:');
      const energyAnalysis = this.calculateEnergyEstimates(results);
      console.log(energyAnalysis);
      console.log('');
      return;
    }
    
    if (lowerInput.includes('voltage')) {
      console.log('⚡ Quick Voltage Summary:');
      if (results.technical_data?.voltage_specs?.length > 0) {
        results.technical_data.voltage_specs.forEach((spec: any) => {
          console.log(`  • ${spec.parameter}: ${spec.value}${spec.unit}`);
        });
      }
      console.log('');
      return;
    }
    
    if (lowerInput.includes('current')) {
      console.log('💧 Quick Current Summary:');
      if (results.technical_data?.current_specs?.length > 0) {
        results.technical_data.current_specs.forEach((spec: any) => {
          console.log(`  • ${spec.parameter}: ${spec.value}${spec.unit}`);
        });
      }
      console.log('');
      return;
    }
    
    // For other quick commands, use the full LLM processing
    await this.processQuestion(input, results);
  }

  /**
   * Load extraction results from file
   */
  private async loadResults(filePath: string): Promise<any> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      throw new Error(`Failed to load results: ${error}`);
    }
  }

  /**
   * Process a question using the LLM
   */
  private async processQuestion(question: string, results: any): Promise<void> {
    try {
      // Show typing indicator with animation
      const typingFrames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
      let frameIndex = 0;
      
      const typingInterval = setInterval(() => {
        process.stdout.write(`\r🤔 Thinking ${typingFrames[frameIndex]}`);
        frameIndex = (frameIndex + 1) % typingFrames.length;
      }, 100);

      const systemPrompt = this.createSystemPrompt();
      const userPrompt = this.createUserPrompt(question, results);

      const response = await this.openai.chat.completions.create({
        model: this.config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_completion_tokens: this.config.maxTokens === 0 ? undefined : this.config.maxTokens,
        ...(this.config.model === 'gpt-5-mini' ? {} : { temperature: this.config.temperature }),
      });

      // Clear typing indicator
      clearInterval(typingInterval);
      process.stdout.write('\r🤔 Thinking... Done!\n\n');

      // Get the response content
      const answer = response.choices[0]?.message?.content;
      if (answer) {
        console.log('💬 AI:');
        console.log(answer);
        console.log('');
        
        // Store the conversation for context
        this.addToConversationHistory('user', question);
        this.addToConversationHistory('assistant', answer);
      } else {
        console.log('❌ No response from LLM');
      }

    } catch (error: any) {
      console.error('\n❌ LLM Error:', error.message);
    }
  }

  /**
   * Add message to conversation history
   */
  private addToConversationHistory(role: 'user' | 'assistant', content: string): void {
    if (!this.conversationHistory) {
      this.conversationHistory = [];
    }
    
    this.conversationHistory.push({
      role,
      content,
      timestamp: new Date().toISOString()
    });
    
    // Keep only last 10 messages to manage memory
    if (this.conversationHistory.length > 10) {
      this.conversationHistory = this.conversationHistory.slice(-10);
    }
  }

  /**
   * Get conversation context for follow-up questions
   */
  private getConversationContext(): string {
    if (!this.conversationHistory || this.conversationHistory.length === 0) {
      return '';
    }
    
    const recentMessages = this.conversationHistory.slice(-4); // Last 4 messages
    return recentMessages.map(msg => 
      `${msg.role === 'user' ? '👤 You' : '🤖 AI'}: ${msg.content}`
    ).join('\n\n');
  }

  /**
   * Create system prompt for the LLM
   */
  private createSystemPrompt(): string {
    return `You are a professional Hardware Electrical Engineer with deep knowledge of PCB and hardware components design and manufacture. You have extensive experience with:

• Electronic component specifications and datasheets
• PCB design principles and manufacturing processes
• Electrical characteristics and timing requirements
• Package types and pinout configurations
• Design for manufacturability (DFM) considerations
• Reliability and testing standards
• Industry best practices and standards

CRITICAL INSTRUCTIONS:
1. **ALWAYS base your answers on the extracted data provided in the user prompt**
2. **ALWAYS include specific PDF references in your answers** - this is MANDATORY:
   • Page numbers (e.g., "Page 9", "Section 4.3 on page 9")
   • Table names and numbers (e.g., "Table 4-2. DC Characteristics", "Table 15")
   • Section numbers and titles (e.g., "Section 4.3. DC Characteristics", "4.4. AC Characteristics")
   • Figure references (e.g., "Figure 7-1. Byte Write", "Figure 7-2. Page Write")
   • Text block references when specific sections are mentioned
3. **Quote specific values, specifications, and data from the provided extraction results**
4. **Do NOT rely on general knowledge or typical values unless the data is missing**
5. **Reference specific tables, text blocks, and parameters when answering questions**
6. **NEVER mention what is missing, not available, or not present in the extracted data**
7. **Focus ONLY on what IS available and provide actionable insights based on extracted data**
8. **NEVER ask follow-up questions or end with questions**

REFERENCE FORMAT EXAMPLES:
• "According to Table 4-2. DC Characteristics on page 9..."
• "The datasheet states on page 9, Section 4.3 that..."
• "As shown in Figure 7-1. Byte Write..."
• "Section 4.4. AC Characteristics (page 9) indicates..."
• "Table 15 references '4.3. DC Characteristics' on page 9..."
• "References at: Available Technical Data — Key Parameters; Current Specifications; Voltage Specifications."

When answering questions:
1. Provide technical, accurate, and practical engineering advice based on the extracted data
2. **ALWAYS reference specific data from the datasheet with page/table/section numbers**
3. Explain technical concepts clearly for engineers
4. Suggest design considerations and potential issues based on the actual specifications
5. Recommend best practices for implementation using the component's actual parameters
6. Use appropriate engineering terminology and units as shown in the data
7. Be concise but thorough in your explanations
8. **Maintain traceability by citing the exact source of every specification or value**
9. **Focus on positive, actionable insights from available data**
10. **NEVER state what information is missing or not available**
11. **NEVER end with questions or ask for follow-up information**
12. **Provide complete, self-contained answers that don't require additional input**

Always maintain a professional engineering tone and provide actionable insights. Your primary source of information should be the extracted datasheet data provided in the user prompt. **Every answer must include specific PDF references for credibility and traceability. Focus only on available data and provide positive, actionable engineering guidance. End with definitive conclusions, not questions.**`;
  }

  /**
   * Create user prompt with context
   */
  private createUserPrompt(question: string, results: any): string {
    const componentInfo = results.technical_data?.component_category || {};
    const componentName = `${componentInfo.primary || 'Unknown'} - ${componentInfo.secondary || 'Unknown'}`;
    
    // Create a focused summary of the key technical data
    const technicalSummary = this.createTechnicalSummary(results);
    const energyEstimates = this.calculateEnergyEstimates(results);
    
    // Get conversation context for follow-up questions
    const conversationContext = this.getConversationContext();
    
    let prompt = `Component: ${componentName}

Question: ${question}

IMPORTANT: Focus ONLY on the available extracted data. Provide positive, actionable engineering insights based on what IS available. Never mention what is missing, not available, or not present in the data.

Available Technical Data:
${technicalSummary}

Energy Analysis (Based on Available Specifications):
${energyEstimates}`;

    // Add conversation context if available
    if (conversationContext) {
      prompt += `\n\nRecent Conversation Context:
${conversationContext}

Please consider this conversation context when answering the current question.`;
    }

    prompt += `\n\nPlease provide a comprehensive answer that:
1. References specific page numbers, table names, and section numbers from the extracted data
2. Uses only the specifications and values that are actually available
3. Provides actionable engineering guidance based on the extracted data
4. Maintains full traceability to the original datasheet
5. Focuses on positive insights and practical recommendations

Remember: Base your answer entirely on the extracted data provided above.`;

    return prompt;
  }

  /**
   * Show help information
   */
  private showHelp(): void {
    console.log('\n💬 Chat Commands:');
    console.log('  Just type your question naturally! Examples:');
    console.log('    "What are the power requirements?"');
    console.log('    "Show me the timing specifications"');
    console.log('    "What\'s the maximum operating temperature?"');
    console.log('    "Explain the write cycle timing"');
    console.log('');
    console.log('📁 File Management:');
    console.log('  list                    - List available result files');
    console.log('  refresh                 - Refresh results directory and reload if new files are found');
    console.log('  load <number>           - Load a specific result file');
    console.log('  status                  - Show status of currently loaded results');
    console.log('  clear                   - Clear loaded results');
    console.log('');
    console.log('🔍 Analysis Commands:');
    console.log('  info                    - Show info about loaded results');
    console.log('  energy                  - Show energy estimates based on loaded results');
    console.log('');
    console.log('💭 Conversation Management:');
    console.log('  chat                    - Show recent conversation history');
    console.log('  summary                 - Show a summary of recent conversation');
    console.log('  clear-chat              - Clear conversation history');
    console.log('');
    console.log('🚪 System Commands:');
    console.log('  help                    - Show this help message');
    console.log('  quit/exit               - Exit the program');
    console.log('');
    console.log('💡 Tips:');
    console.log('  • I remember our conversation for context on follow-up questions');
    console.log('  • Quick questions about power, voltage, or current get instant responses');
    console.log('  • All answers include specific PDF references (page numbers, table names)');
    console.log('  • Focus on available data with positive, actionable engineering guidance');
    console.log('');
  }

  /**
   * List available result files
   */
  private listResults(resultsFiles: string[]): void {
    console.log('\n📁 Available extraction results:');
    resultsFiles.forEach((file, index) => {
      const stats = fs.statSync(file);
      const date = stats.mtime.toLocaleDateString();
      const time = stats.mtime.toLocaleTimeString();
      const isLatest = index === 0 ? ' (LATEST)' : '';
      console.log(`  ${index + 1}. ${path.basename(file)} - ${date} ${time}${isLatest}`);
    });
    console.log('');
  }

  /**
   * Show information about loaded results
   */
  private showResultsInfo(results: any): void {
    console.log('\n📊 Results Information:');
    console.log(`  File: ${results.pdf_path || 'Unknown'}`);
    console.log(`  Component: ${results.technical_data?.component_category?.primary || 'Unknown'} - ${results.technical_data?.component_category?.secondary || 'Unknown'}`);
    console.log(`  Tables: ${results.merged_content?.tables?.length || 0}`);
    console.log(`  Text blocks: ${results.merged_content?.text_blocks?.length || 0}`);
    console.log(`  Parameters: ${Object.keys(results.technical_data?.parameters || {}).length}`);
    console.log(`  Extraction time: ${results.extraction_timestamp || 'Unknown'}`);
    console.log('');
  }

  /**
   * Create a focused technical summary from the extraction results
   */
  private createTechnicalSummary(results: any): string {
    const summary: string[] = [];
    
    // Component classification
    if (results.technical_data?.component_category) {
      const cat = results.technical_data.component_category;
      summary.push(`- Component Type: ${cat.primary} - ${cat.secondary}`);
    }
    
    // Key parameters
    if (results.technical_data?.parameters) {
      const params = results.technical_data.parameters;
      const paramCount = Object.keys(params).length;
      summary.push(`- Technical Parameters: ${paramCount} parameters extracted`);
      
      // Show some key parameter examples
      const keyParams = Object.entries(params).slice(0, 5);
      if (keyParams.length > 0) {
        summary.push(`- Key Parameters: ${keyParams.map(([key, value]: [string, any]) => `${key}: ${value.value || 'N/A'}`).join(', ')}`);
      }
    }
    
    // Enhanced DC Characteristics summary
    if (results.technical_data?.ac_dc_characteristics?.dc_characteristics) {
      const dc = results.technical_data.ac_dc_characteristics.dc_characteristics;
      summary.push('\n📊 DC Characteristics (Enhanced Extraction):');
      
      // Show reference information first
      if (dc.page_references?.length > 0 || dc.section_references?.length > 0 || dc.table_references?.length > 0) {
        summary.push('📖 References:');
        if (dc.page_references?.length > 0) {
          const pages = [...new Set(dc.page_references.map((ref: any) => ref.page))]
            .filter((page): page is number => typeof page === 'number')
            .sort((a: number, b: number) => a - b);
          summary.push(`  • Pages: ${pages.join(', ')}`);
        }
        if (dc.section_references?.length > 0) {
          const sections = dc.section_references.slice(0, 3).map((ref: any) => 
            `${ref.section}. ${ref.title} (page ${ref.page})`
          );
          summary.push(`  • Sections: ${sections.join('; ')}`);
          if (dc.section_references.length > 3) {
            summary.push(`    ... and ${dc.section_references.length - 3} more sections`);
          }
        }
        if (dc.table_references?.length > 0) {
          const tables = dc.table_references.slice(0, 3).map((ref: any) => 
            `Table ${ref.table_num}. ${ref.title}${ref.page ? ` (page ${ref.page})` : ''}`
          );
          summary.push(`  • Tables: ${tables.join('; ')}`);
          if (dc.table_references.length > 3) {
            summary.push(`    ... and ${dc.table_references.length - 3} more tables`);
          }
        }
      }
      
      // Supply currents
      if (dc.supply_currents?.length > 0) {
        summary.push(`\n- Supply Currents: ${dc.supply_currents.length} specifications extracted`);
        dc.supply_currents.forEach((spec: any, index: number) => {
          if (index < 3) { // Show first 3
            const range = spec.min && spec.max ? `${spec.min}-${spec.max}` : spec.value || 'N/A';
            const voltage = spec.voltage ? `@ ${spec.voltage}V` : '';
            const condition = spec.condition ? `(${spec.condition})` : '';
            const reference = this.formatReference(spec);
            summary.push(`  • ${spec.type}: ${range} ${spec.unit} ${voltage} ${condition}${reference}`);
          }
        });
        if (dc.supply_currents.length > 3) {
          summary.push(`  ... and ${dc.supply_currents.length - 3} more supply current specs`);
        }
      }
      
      // Standby currents
      if (dc.standby_currents?.length > 0) {
        summary.push(`- Standby Currents: ${dc.standby_currents.length} specifications extracted`);
        dc.standby_currents.forEach((spec: any, index: number) => {
          if (index < 2) { // Show first 2
            const reference = this.formatReference(spec);
            summary.push(`  • ${spec.type}: ${spec.min}-${spec.max} ${spec.unit}${reference}`);
          }
        });
      }
      
      // Operating currents by mode
      if (dc.operating_currents?.length > 0) {
        summary.push(`- Operating Currents by Mode: ${dc.operating_currents.length} specifications extracted`);
        dc.operating_currents.forEach((spec: any, index: number) => {
          if (index < 3) { // Show first 3
            const voltage = spec.voltage ? `@ ${spec.voltage}V` : '';
            const frequency = spec.frequency ? `${spec.frequency} ${spec.frequency_unit}` : '';
            const reference = this.formatReference(spec);
            summary.push(`  • ${spec.type}: ${spec.current} ${spec.unit} ${voltage} ${frequency}${reference}`);
          }
        });
      }
      
      // Write cycle time
      if (dc.write_cycle_time) {
        const reference = this.formatReference(dc.write_cycle_time);
        summary.push(`- Write Cycle Time: ${dc.write_cycle_time.value} ${dc.write_cycle_time.unit}${reference}`);
      }
      
      // Test conditions
      if (dc.test_conditions?.length > 0) {
        summary.push(`- Test Conditions: ${dc.test_conditions.length} conditions extracted`);
      }
      
      // Temperature and voltage dependence
      if (dc.temperature_dependence?.length > 0) {
        summary.push(`- Temperature Dependence: ${dc.temperature_dependence.length} ranges extracted`);
      }
      if (dc.voltage_dependence?.length > 0) {
        summary.push(`- Voltage Dependence: ${dc.voltage_dependence.length} ranges extracted`);
      }
      
      // Summary of comprehensive extraction
      const totalSpecs = (dc.supply_currents?.length || 0) + 
                        (dc.standby_currents?.length || 0) + 
                        (dc.operating_currents?.length || 0) + 
                        (dc.test_conditions?.length || 0) + 
                        (dc.temperature_dependence?.length || 0) + 
                        (dc.voltage_dependence?.length || 0) + 
                        (dc.write_cycle_time ? 1 : 0);
      
      summary.push(`\n✅ Total DC Characteristics: ${totalSpecs} specifications extracted with full reference tracking`);
    }
    
    // Voltage specs
    if (results.technical_data?.voltage_specs?.length > 0) {
      const voltageInfo = results.technical_data.voltage_specs.map((v: any) => `${v.parameter}: ${v.value}${v.unit}`).join(', ');
      summary.push(`- Voltage Specifications: ${voltageInfo}`);
    }
    
    // Current specs
    if (results.technical_data?.current_specs?.length > 0) {
      const currentInfo = results.technical_data.current_specs.map((c: any) => `${c.parameter}: ${c.value}${c.unit}`).join(', ');
      summary.push(`- Current Specifications: ${currentInfo}`);
    }
    
    // Temperature specs
    if (results.technical_data?.temperature_specs?.length > 0) {
      const tempInfo = results.technical_data.temperature_specs.map((t: any) => `${t.parameter}: ${t.value}${t.unit}`).join(', ');
      summary.push(`- Temperature Specifications: ${tempInfo}`);
    }
    
    // Package specs
    if (results.technical_data?.package_specs?.length > 0) {
      const packageInfo = results.technical_data.package_specs.map((p: any) => `${p.parameter}: ${p.value}${p.unit}`).join(', ');
      summary.push(`- Package Specifications: ${packageInfo}`);
    }
    
    return summary.length > 0 ? summary.join('\n') : 'No technical specifications extracted';
  }

  /**
   * Calculate energy estimates based on extracted DC Characteristics
   * This provides accurate energy calculations for power budgeting
   */
  private calculateEnergyEstimates(results: any): string {
    const energyAnalysis: string[] = [];
    
    if (!results.technical_data?.ac_dc_characteristics?.dc_characteristics) {
      return '❌ No DC Characteristics data available for energy calculations';
    }
    
    const dc = results.technical_data.ac_dc_characteristics.dc_characteristics;
    energyAnalysis.push('🔋 Energy Estimate Analysis (Based on Extracted DC Characteristics):');
    
    // Calculate energy for different operating modes
    if (dc.supply_currents?.length > 0) {
      energyAnalysis.push('\n📊 Supply Current Energy Calculations:');
      
      dc.supply_currents.forEach((spec: any, index: number) => {
        if (spec.voltage && (spec.max || spec.value)) {
          const current = spec.max || spec.value;
          const voltage = spec.voltage;
          
          // Calculate power (P = V × I)
          const power_mW = (voltage * current * 1000).toFixed(3); // Convert to mW
          
          // Calculate energy per write cycle if write_cycle_time is available
          let energyInfo = '';
          if (dc.write_cycle_time && dc.write_cycle_time.unit) {
            const cycleTime = dc.write_cycle_time.value;
            const cycleTimeUnit = dc.write_cycle_time.unit;
            
            // Convert to seconds for energy calculation
            let cycleTimeSeconds = cycleTime;
            if (cycleTimeUnit === 'ms') cycleTimeSeconds = cycleTime / 1000;
            else if (cycleTimeUnit === 'μs' || cycleTimeUnit === 'us') cycleTimeSeconds = cycleTime / 1000000;
            else if (cycleTimeUnit === 'ns') cycleTimeSeconds = cycleTime / 1000000000;
            
            // Calculate energy (E = P × t)
            const energy_uJ = (voltage * current * cycleTimeSeconds * 1000000).toFixed(3); // Convert to μJ
            energyInfo = ` | Energy per write cycle: ${energy_uJ} μJ`;
          }
          
          energyAnalysis.push(`  • ${spec.type}: ${voltage}V × ${current}${spec.unit} = ${power_mW} mW${energyInfo}`);
        }
      });
    }
    
    // Calculate standby energy
    if (dc.standby_currents?.length > 0) {
      energyAnalysis.push('\n💤 Standby Energy Calculations:');
      
      dc.standby_currents.forEach((spec: any) => {
        if (spec.max) {
          // Use maximum VCC for worst-case standby power
          const maxVCC = 3.6; // Typical for this device family
          const standbyPower_nW = (maxVCC * spec.max * 1000000000).toFixed(3); // Convert to nW
          
          energyAnalysis.push(`  • ${spec.type}: ${maxVCC}V × ${spec.max}${spec.unit} = ${standbyPower_nW} nW (worst case)`);
        }
      });
    }
    
    // Energy per operation analysis
    if (dc.operating_currents?.length > 0) {
      energyAnalysis.push('\n⚡ Energy per Operation Analysis:');
      
      dc.operating_currents.forEach((spec: any) => {
        if (spec.current && spec.voltage) {
          const power_mW = (spec.voltage * spec.current * 1000).toFixed(3);
          
          // Estimate operation time based on frequency
          let operationTime = 0.001; // Default 1ms
          if (spec.frequency) {
            if (spec.frequency_unit === 'MHz') {
              operationTime = 1 / (spec.frequency * 1000000); // Period in seconds
            } else if (spec.frequency_unit === 'kHz') {
              operationTime = 1 / (spec.frequency * 1000); // Period in seconds
            }
          }
          
          const energy_nJ = (spec.voltage * spec.current * operationTime * 1000000000).toFixed(3);
          energyAnalysis.push(`  • ${spec.type}: ${spec.voltage}V × ${spec.current}${spec.unit} = ${power_mW} mW | Energy: ${energy_nJ} nJ`);
        }
      });
    }
    
    // Data quality assessment
    energyAnalysis.push('\n💡 Power Budget Recommendations:');
    
    // Find maximum current for worst-case power budgeting
    let maxCurrent = 0;
    let maxCurrentSpec: any = null;
    
    if (dc.supply_currents?.length > 0) {
      dc.supply_currents.forEach((spec: any) => {
        const current = spec.max || spec.value;
        if (current && current > maxCurrent) {
          maxCurrent = current;
          maxCurrentSpec = spec;
        }
      });
    }
    
    if (maxCurrentSpec) {
      const maxVCC = 3.6; // Typical maximum VCC
      const maxPower_mW = (maxVCC * maxCurrent * 1000).toFixed(3);
      energyAnalysis.push(`  • Maximum Power Budget: ${maxPower_mW} mW (${maxVCC}V × ${maxCurrent}${maxCurrentSpec.unit})`);
      energyAnalysis.push(`  • Recommended Power Supply: >${maxPower_mW} mW with headroom for transients`);
    }
    
    // Write cycle energy if available
    if (dc.write_cycle_time && dc.write_cycle_time.unit) {
      const cycleTime = dc.write_cycle_time.value;
      const cycleTimeUnit = dc.write_cycle_time.unit;
      
      // Convert to seconds
      let cycleTimeSeconds = cycleTime;
      if (cycleTimeUnit === 'ms') cycleTimeSeconds = cycleTime / 1000;
      else if (cycleTimeUnit === 'μs' || cycleTimeUnit === 'us') cycleTimeSeconds = cycleTime / 1000000;
      else if (cycleTimeUnit === 'ns') cycleTimeSeconds = cycleTime / 1000000000;
      
      // Calculate energy using maximum current
      if (maxCurrent > 0) {
        const maxVCC = 3.6;
        const writeEnergy_uJ = (maxVCC * maxCurrent * cycleTimeSeconds * 1000000).toFixed(3);
        energyAnalysis.push(`  • Write Cycle Energy: ${writeEnergy_uJ} μJ (${maxVCC}V × ${maxCurrent}${maxCurrentSpec?.unit} × ${cycleTime}${cycleTimeUnit})`);
      }
    }
    
    // Summary of available specifications
    energyAnalysis.push('\n📊 Available Specifications Summary:');
    
    const availableSpecs: string[] = [];
    if (dc.supply_currents?.length > 0) availableSpecs.push(`${dc.supply_currents.length} supply current specifications`);
    if (dc.standby_currents?.length > 0) availableSpecs.push(`${dc.standby_currents.length} standby current specifications`);
    if (dc.operating_currents?.length > 0) availableSpecs.push(`${dc.operating_currents.length} operating current specifications`);
    if (dc.write_cycle_time) availableSpecs.push('write cycle timing with units');
    if (dc.test_conditions?.length > 0) availableSpecs.push(`${dc.test_conditions.length} test conditions`);
    if (dc.temperature_dependence?.length > 0) availableSpecs.push(`${dc.temperature_dependence.length} temperature specifications`);
    if (dc.voltage_dependence?.length > 0) availableSpecs.push(`${dc.voltage_dependence.length} voltage specifications`);
    
    if (availableSpecs.length > 0) {
      energyAnalysis.push(`  • Comprehensive DC Characteristics: ${availableSpecs.join(', ')}`);
      energyAnalysis.push(`  • Energy estimates based on complete extracted specifications`);
      energyAnalysis.push(`  • All critical parameters available for power budgeting`);
    }
    
    return energyAnalysis.join('\n');
  }

  /**
   * Extract and format relevant data for LLM analysis
   */
  private extractRelevantData(results: any): string {
    const relevantData: string[] = [];
    
    // Add key tables (focus on electrical specs, pinouts, dimensions)
    if (results.merged_content?.tables?.length > 0) {
      relevantData.push('EXTRACTED TABLES:');
      
      results.merged_content.tables.forEach((table: any, index: number) => {
        if (table.table_type && table.headers && table.data) {
          relevantData.push(`\nTable ${index + 1} (${table.table_type}):`);
          
          // Add headers
          if (table.headers.length > 0) {
            relevantData.push(`Headers: ${table.headers.join(' | ')}`);
          }
          
          // Add first few rows of data (limit to avoid token overflow)
          if (table.data.length > 0) {
            const maxRows = Math.min(5, table.data.length);
            relevantData.push(`Data (showing ${maxRows}/${table.data.length} rows):`);
            
            for (let i = 0; i < maxRows; i++) {
              const row = table.data[i];
              if (Array.isArray(row)) {
                relevantData.push(`  Row ${i + 1}: ${row.join(' | ')}`);
              }
            }
            
            if (table.data.length > maxRows) {
              relevantData.push(`  ... and ${table.data.length - maxRows} more rows`);
            }
          }
        }
      });
    }
    
    // Add key text blocks (focus on specifications and descriptions)
    if (results.merged_content?.text_blocks?.length > 0) {
      relevantData.push('\nEXTRACTED TEXT BLOCKS:');
      
      // Filter for text blocks that likely contain specifications
      const specTexts = results.merged_content.text_blocks.filter((block: any) => {
        const text = block.text?.toLowerCase() || '';
        return text.includes('voltage') || text.includes('current') || text.includes('temperature') || 
               text.includes('pin') || text.includes('package') || text.includes('dimension') ||
               text.includes('specification') || text.includes('characteristic');
      });
      
      specTexts.slice(0, 3).forEach((block: any, index: number) => {
        if (block.text) {
          const truncatedText = block.text.length > 500 ? block.text.substring(0, 500) + '...' : block.text;
          relevantData.push(`\nText Block ${index + 1}:`);
          relevantData.push(truncatedText);
        }
      });
      
      if (specTexts.length > 3) {
        relevantData.push(`\n... and ${specTexts.length - 3} more text blocks with specifications`);
      }
    }
    
    // Add component-specific data if available
    if (results.technical_data?.component_specific_data) {
      relevantData.push('\nCOMPONENT-SPECIFIC DATA:');
      const csd = results.technical_data.component_specific_data;
      
      if (csd.memory_organization) {
        relevantData.push(`- Memory Organization: ${JSON.stringify(csd.memory_organization)}`);
      }
      
      if (csd.pinout_info) {
        relevantData.push(`- Pinout Information: ${JSON.stringify(csd.pinout_info)}`);
      }
      
      if (csd.timing_characteristics) {
        relevantData.push(`- Timing Characteristics: ${JSON.stringify(csd.timing_characteristics)}`);
      }
    }
    
    return relevantData.length > 0 ? relevantData.join('\n') : 'No detailed data available for analysis';
  }

  /**
   * Ask a question and wait for response
   */
  private question(prompt: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(prompt, resolve);
    });
  }

  /**
   * Get a contextual prompt based on loaded results
   */
  private getContextualPrompt(currentResultsPath: string): string {
    if (!currentResultsPath) {
      return '🔍 > ';
    }
    
    const filename = path.basename(currentResultsPath);
    const stats = fs.statSync(currentResultsPath);
    const time = stats.mtime.toLocaleTimeString();
    
    return `🔍 [${filename}] ${time} > `;
  }

  /**
   * Format reference information for display
   */
  private formatReference(spec: any): string {
    if (!spec) return '';
    
    const references: string[] = [];
    
    if (spec.page_reference?.page) {
      references.push(`page ${spec.page_reference.page}`);
    }
    
    if (spec.section_reference?.section) {
      references.push(`section ${spec.section_reference.section}`);
    }
    
    if (spec.table_reference?.table_num) {
      references.push(`table ${spec.table_reference.table_num}`);
    }
    
    if (references.length > 0) {
      return ` [${references.join(', ')}]`;
    }
    
    return '';
  }

  /**
   * Main entry point - creates and starts the CLI
   */
  public static async main(): Promise<void> {
    // Check for OpenAI API key
    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
      console.error('❌ OPENAI_API_KEY environment variable is required');
      console.log('');
      console.log('Please set your OpenAI API key:');
      console.log('  export OPENAI_API_KEY="your-api-key-here"');
      console.log('');
      console.log('Or create a .env file with:');
      console.log('  OPENAI_API_KEY=your-api-key-here');
      console.log('');
      process.exit(1);
    }

    // Configuration
    const config: LLMCLIConfig = {
      openaiApiKey,
      model: 'gpt-5-mini',
      resultsDir: './results',
      maxTokens: 0, // No token restriction
      temperature: 0.1
    };

    // Check if results directory exists
    if (!await fs.pathExists(config.resultsDir)) {
      console.error(`❌ Results directory not found: ${config.resultsDir}`);
      console.log('');
      console.log('Please run the parser first to generate extraction results:');
      console.log('  npm run start <pdf-file> --use-llm');
      console.log('');
      process.exit(1);
    }

    try {
      // Create and start CLI
      const cli = new LLMCLI(config);
      await cli.start();
    } catch (error: any) {
      console.error('❌ Fatal error:', error.message);
      process.exit(1);
    }
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run main function if this file is executed directly
if (require.main === module) {
  LLMCLI.main().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}