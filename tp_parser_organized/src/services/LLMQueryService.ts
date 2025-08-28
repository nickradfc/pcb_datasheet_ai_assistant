/**
 * Service for handling LLM queries and responses
 */

import OpenAI from 'openai';
import { LLMCLIConfig } from '../cli/LLMCLI';

export class LLMQueryService {
  private openai: OpenAI;
  private config: LLMCLIConfig;

  constructor(openai: OpenAI, config: LLMCLIConfig) {
    this.openai = openai;
    this.config = config;
  }

  /**
   * Process a user question using LLM
   */
  async query(
    question: string, 
    results: any, 
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>
  ): Promise<string> {
    try {
      // Prepare context from results
      const context = this.prepareContext(results);
      
      // Prepare conversation history
      const messages = this.prepareMessages(question, context, conversationHistory);
      
      // Make API call
      const completion = await this.openai.chat.completions.create({
        model: this.config.model,
        messages,
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
      });

      const response = completion.choices[0]?.message?.content || 'No response generated';
      return this.formatResponse(response);
      
    } catch (error) {
      console.error('LLM API Error:', error);
      throw new Error('Failed to process question with LLM');
    }
  }

  /**
   * Prepare context from extraction results
   */
  private prepareContext(results: any): string {
    let context = '';
    
    // Component information
    if (results.technical_data?.component_category) {
      const cat = results.technical_data.component_category;
      context += `Component: ${cat.primary} - ${cat.secondary}\n`;
    }
    
    // Key specifications
    if (results.technical_data?.voltage_specs?.length > 0) {
      context += `Voltage specs: ${results.technical_data.voltage_specs.length} found\n`;
    }
    
    if (results.technical_data?.current_specs?.length > 0) {
      context += `Current specs: ${results.technical_data.current_specs.length} found\n`;
    }
    
    if (results.technical_data?.temperature_specs?.length > 0) {
      context += `Temperature specs: ${results.technical_data.temperature_specs.length} found\n`;
    }
    
    if (results.technical_data?.package_specs?.length > 0) {
      context += `Package specs: ${results.technical_data.package_specs.length} found\n`;
    }
    
    // Parameters
    if (results.technical_data?.parameters) {
      const paramCount = Object.keys(results.technical_data.parameters).length;
      context += `Parameters: ${paramCount} extracted\n`;
    }
    
    // Tables and text
    if (results.merged_content?.tables?.length > 0) {
      context += `Tables: ${results.merged_content.tables.length} extracted\n`;
    }
    
    if (results.merged_content?.text_blocks?.length > 0) {
      context += `Text blocks: ${results.merged_content.text_blocks.length} extracted\n`;
    }
    
    return context;
  }

  /**
   * Prepare messages for LLM API call
   */
  private prepareMessages(
    question: string, 
    context: string, 
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>
  ): any[] {
    const messages: any[] = [
      {
        role: 'system',
        content: this.getSystemPrompt()
      }
    ];

    // Add context message
    if (context) {
      messages.push({
        role: 'user',
        content: `Context about the extracted datasheet:\n${context}\n\nNow answer this question: ${question}`
      });
    } else {
      messages.push({
        role: 'user',
        content: question
      });
    }

    // Add recent conversation history (last 5 exchanges)
    const recentHistory = conversationHistory.slice(-10);
    recentHistory.forEach(item => {
      messages.push({
        role: item.role,
        content: item.content
      });
    });

    return messages;
  }

  /**
   * Get system prompt for LLM
   */
  private getSystemPrompt(): string {
    return `You are a Hardware Engineering AI Assistant specialized in analyzing technical datasheets. 

Your expertise includes:
• Component specifications and parameters
• Electrical characteristics and timing
• Package information and pinouts
• Design considerations and best practices
• Manufacturing and reliability data
• Power consumption and energy estimates
• DC Characteristics analysis for power budgeting

You have access to extracted data from a technical datasheet including:
• Component type and category
• Voltage, current, temperature, and package specifications
• Technical parameters and characteristics
• Tables and text content

Provide clear, accurate, and helpful responses. When possible, reference specific values from the extracted data. If information is missing, acknowledge it and suggest what might be needed for a complete analysis.

Be conversational but professional, and always aim to help engineers make informed design decisions.`;
  }

  /**
   * Format the LLM response for display
   */
  private formatResponse(response: string): string {
    // Clean up any markdown formatting if present
    return response
      .replace(/```/g, '')
      .replace(/`/g, '')
      .trim();
  }

  /**
   * Generate a summary of the extracted data
   */
  async generateSummary(results: any): Promise<string> {
    const question = "Please provide a comprehensive summary of this datasheet, highlighting the key specifications, parameters, and any important design considerations.";
    
    try {
      return await this.query(question, results, []);
    } catch (error) {
      return "Unable to generate summary at this time.";
    }
  }

  /**
   * Analyze specific aspects of the data
   */
  async analyzeAspect(results: any, aspect: string): Promise<string> {
    const question = `Please analyze the ${aspect} aspects of this datasheet. Focus on key specifications, design implications, and any important considerations for engineers.`;
    
    try {
      return await this.query(question, results, []);
    } catch (error) {
      return `Unable to analyze ${aspect} at this time.`;
    }
  }
}
