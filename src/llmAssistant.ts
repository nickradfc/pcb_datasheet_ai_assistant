import { readFile, readdir } from 'fs/promises';
import { join } from 'path';
import OpenAI from 'openai';
import * as readline from 'readline';
import { ComponentCategoryUtils, ComponentCategory } from './utils/componentCategoryUtils';
import { PROMPTS } from './prompts';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class LLMAssistant {
  private openai: OpenAI;
  private conversation: ChatMessage[] = [];
  private datasheetContent: string = '';
  private componentCategory: ComponentCategory = ComponentCategory.UNKNOWN;
  private rl: readline.Interface;

  constructor() {
    // Initialize OpenAI client
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    // Initialize readline interface for interactive chat
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  /**
   * Load the parsed datasheet content from file
   */
  async loadDatasheetContent(filePath: string): Promise<void> {
    try {
      console.log(`📖 Loading datasheet content from: ${filePath}`);
      this.datasheetContent = await readFile(filePath, 'utf-8');
      
      // Detect component category using LLM analysis
      console.log('🤖 Analyzing component category using LLM...');
      this.componentCategory = await ComponentCategoryUtils.identifyComponentCategory(this.datasheetContent, this.openai);
      
      console.log(`✅ Loaded datasheet content (${this.datasheetContent.length} characters)`);
      console.log(`🔍 Detected component category: ${this.componentCategory}`);
    } catch (error) {
      throw new Error(`Failed to load datasheet content: ${error}`);
    }
  }

  /**
   * Get the combined system prompt for PCB engineering assistance
   */
  private getSystemPrompt(): string {
    const basePrompt = PROMPTS.MAIN_SYSTEM;
    const categoryPrompt = this.getCategorySpecificPrompt();
    
    // Show category and combined prompt
    console.log(`\n🔍 Component Category: ${this.componentCategory}`);
    console.log('\n📝 System Prompt:');
    console.log('='.repeat(80));
    console.log(basePrompt);
    if (categoryPrompt.length > 0) {
      console.log(categoryPrompt);
    }
    console.log('='.repeat(80));
    console.log('');

    return `${basePrompt}

${categoryPrompt}

EXTRACTED DATASHEET CONTENT:
${this.datasheetContent}`;
  }

  /**
   * Get category-specific prompt based on detected component type
   */
  private getCategorySpecificPrompt(): string {
    return ComponentCategoryUtils.getCategorySpecificPrompt(this.componentCategory);
  }

  /**
   * Get the detected component category
   */
  getComponentCategory(): ComponentCategory {
    return this.componentCategory;
  }

  /**
   * Send a message to the LLM and get response
   */
  async sendMessage(userMessage: string): Promise<string> {
    try {
      // Add user message to conversation
      this.conversation.push({
        role: 'user',
        content: userMessage
      });

      console.log('🤖 Thinking...');

      // Call OpenAI API
      const completion = await this.openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: this.getSystemPrompt()
          },
          ...this.conversation
        ],
        temperature: 0,
        max_tokens: 4000
      });

      const assistantResponse = completion.choices[0]?.message?.content;
      
      if (!assistantResponse) {
        throw new Error('No response received from OpenAI');
      }

      // Add assistant response to conversation
      this.conversation.push({
        role: 'assistant',
        content: assistantResponse
      });

      return assistantResponse;

    } catch (error) {
      throw new Error(`Failed to get LLM response: ${error}`);
    }
  }

  /**
   * Start interactive chat session
   */
  async startInteractiveChat(): Promise<void> {
    console.log('\n🎯 PCB Datasheet Assistant Ready!');
    console.log('💡 Ask me anything about the loaded PCB component datasheet.');
    console.log('📋 Examples:');
    console.log('   • What are the key features of this component?');
    console.log('   • What is the operating voltage range?');
    console.log('   • How do I configure the I2C interface?');
    console.log('   • What are the timing requirements?');
    console.log('   • What package options are available?');
    console.log('\n💬 Type "exit" to quit, "clear" to clear conversation history\n');

    while (true) {
      const userInput = await this.getUserInput('🔍 Your question: ');
      
      if (userInput.toLowerCase() === 'exit') {
        console.log('\n👋 Goodbye! Thanks for using PCB Datasheet Assistant.');
        break;
      }
      
      if (userInput.toLowerCase() === 'clear') {
        this.conversation = [];
        console.log('\n🧹 Conversation history cleared.\n');
        continue;
      }

      if (userInput.trim() === '') {
        continue;
      }

      try {
        const response = await this.sendMessage(userInput);
        console.log('\n🤖 Assistant:', response);
        console.log('\n' + '─'.repeat(80) + '\n');
      } catch (error) {
        console.error('\n❌ Error:', error);
        console.log('\n' + '─'.repeat(80) + '\n');
      }
    }

    this.rl.close();
  }

  /**
   * Get user input from readline
   */
  private getUserInput(prompt: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(prompt, (answer) => {
        resolve(answer);
      });
    });
  }

  /**
   * Get conversation history
   */
  getConversationHistory(): ChatMessage[] {
    return [...this.conversation];
  }

  /**
   * Clear conversation history
   */
  clearConversation(): void {
    this.conversation = [];
  }
}

/**
 * CLI function to start the interactive assistant
 */
export async function startAssistantCLI(): Promise<void> {
  console.log('🚀 Starting PCB Datasheet Assistant...');
  
  // Check for OpenAI API key
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ Error: OPENAI_API_KEY environment variable is required');
    console.error('Please set your OpenAI API key:');
    console.error('export OPENAI_API_KEY="your-api-key-here"');
    process.exit(1);
  }

  const assistant = new LLMAssistant();

  try {
    // Find the most recent LLM-parsed content file
    const resultsDir = join(process.cwd(), 'results');
    const files = await readdir(resultsDir);
    const llmFiles = files
      .filter(file => file.startsWith('llm-parsed-content-') && file.endsWith('.txt'))
      .sort()
      .reverse(); // Most recent first
    
    if (llmFiles.length === 0) {
      console.error('❌ No LLM-parsed content files found in results directory');
      console.error('Please run the PDF parser first: npm start');
      process.exit(1);
    }
    
    // const datasheetPath = join(resultsDir, llmFiles[0]);
    // console.log(`📖 Using LLM-parsed content: ${llmFiles[0]}`);
    
    // Commented out hardcoded path for debugging
    const datasheetPath = join(process.cwd(), 'results', 'llm-parsed-content-2025-09-10T21-46-24-971Z.txt');
    
    await assistant.loadDatasheetContent(datasheetPath);
    
    // Start interactive chat
    await assistant.startInteractiveChat();

  } catch (error) {
    console.error('💥 Failed to start assistant:', error);
    process.exit(1);
  }
}

// CLI entry point
if (require.main === module) {
  startAssistantCLI().catch(error => {
    console.error('💥 Unhandled error:', error);
    process.exit(1);
  });
}

export default LLMAssistant;
