/**
 * LLM Command Line Interface for Technical Datasheet Analysis
 * Simplified and reorganized version
 */

import OpenAI from 'openai';
import * as readline from 'readline';
import { FileUtils } from '../utils/fileUtils';
import { LLMQueryService } from '../services/LLMQueryService';
import { CLIDisplayService } from './CLIDisplayService';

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
  private queryService: LLMQueryService;
  private displayService: CLIDisplayService;

  constructor(config: LLMCLIConfig) {
    this.config = config;
    this.openai = new OpenAI({
      apiKey: config.openaiApiKey,
    });
    
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    this.queryService = new LLMQueryService(this.openai, config);
    this.displayService = new CLIDisplayService();
  }

  /**
   * Start the interactive CLI session
   */
  public async start(): Promise<void> {
    this.displayService.showWelcomeMessage();

    // Load available extraction results
    const resultsFiles = await FileUtils.getAvailableResults(this.config.resultsDir);
    
    if (resultsFiles.length === 0) {
      this.displayService.showNoResultsMessage();
      return;
    }

    this.displayService.showAvailableResults(resultsFiles);

    // Auto-load the most recent file
    let currentResults: any = null;
    let currentResultsPath: string = '';
    
    if (resultsFiles.length > 0) {
      currentResultsPath = resultsFiles[0];
      currentResults = await FileUtils.loadResults(currentResultsPath);
      this.displayService.showLoadedResults(currentResultsPath);
    }

    // Start interactive loop with pre-loaded results
    await this.interactiveLoop(resultsFiles, currentResults, currentResultsPath);
  }

  /**
   * Main interactive loop
   */
  private async interactiveLoop(
    resultsFiles: string[], 
    currentResults: any, 
    currentResultsPath: string
  ): Promise<void> {
    while (true) {
      try {
        const input = await this.promptUser('💬 Ask a question (or type "help" for commands): ');
        
        if (input.toLowerCase() === 'quit' || input.toLowerCase() === 'exit') {
          console.log('👋 Goodbye!');
          break;
        }
        
        if (input.toLowerCase() === 'help') {
          this.displayService.showHelp();
          continue;
        }
        
        if (input.toLowerCase() === 'load') {
          const newResults = await this.handleLoadCommand(resultsFiles);
          if (newResults) {
            currentResults = newResults.results;
            currentResultsPath = newResults.path;
          }
          continue;
        }
        
        if (input.toLowerCase() === 'info') {
          this.displayService.showCurrentResultsInfo(currentResults, currentResultsPath);
          continue;
        }
        
        if (input.toLowerCase() === 'clear') {
          this.conversationHistory = [];
          console.log('🗑️  Conversation history cleared');
          continue;
        }
        
        // Process user question
        if (currentResults) {
          await this.processUserQuestion(input, currentResults);
        } else {
          console.log('❌ No results loaded. Use "load" to select a results file.');
        }
        
      } catch (error) {
        console.error('❌ Error processing input:', error);
      }
    }
    
    this.rl.close();
  }

  /**
   * Process user question using LLM
   */
  private async processUserQuestion(question: string, results: any): Promise<void> {
    try {
      console.log('🤖 Processing your question...');
      
      const response = await this.queryService.query(question, results, this.conversationHistory);
      
      // Add to conversation history
      this.conversationHistory.push({ role: 'user', content: question, timestamp: new Date().toISOString() });
      this.conversationHistory.push({ role: 'assistant', content: response, timestamp: new Date().toISOString() });
      
      // Display response
      this.displayService.showResponse(response);
      
    } catch (error) {
      console.error('❌ Error processing question:', error);
      console.log('💡 Try rephrasing your question or check the results file.');
    }
  }

  /**
   * Handle load command
   */
  private async handleLoadCommand(resultsFiles: string[]): Promise<{ results: any; path: string } | null> {
    console.log('\n📁 Available results files:');
    resultsFiles.forEach((file, index) => {
      const stats = FileUtils.getFileStats(file);
      const isLatest = index === 0 ? ' (LATEST)' : '';
      console.log(`  ${index + 1}. ${require('path').basename(file)} - ${stats.date} ${stats.time}${isLatest}`);
    });
    
    const selection = await this.promptUser('\nEnter file number to load (or press Enter to cancel): ');
    
    if (!selection.trim()) {
      return null;
    }
    
    const fileIndex = parseInt(selection) - 1;
    if (fileIndex >= 0 && fileIndex < resultsFiles.length) {
      const selectedFile = resultsFiles[fileIndex];
      const results = await FileUtils.loadResults(selectedFile);
      console.log(`✅ Loaded: ${require('path').basename(selectedFile)}`);
      return { results, path: selectedFile };
    } else {
      console.log('❌ Invalid selection');
      return null;
    }
  }

  /**
   * Prompt user for input
   */
  private promptUser(prompt: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(prompt, (answer) => {
        resolve(answer.trim());
      });
    });
  }
}
