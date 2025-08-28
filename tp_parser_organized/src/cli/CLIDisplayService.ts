/**
 * Service for handling CLI display and user interface
 */

import * as path from 'path';
import { FileUtils } from '../utils/fileUtils';

export class CLIDisplayService {
  /**
   * Show welcome message
   */
  showWelcomeMessage(): void {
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
  }

  /**
   * Show available results
   */
  showAvailableResults(resultsFiles: string[]): void {
    console.log('📁 Available extraction results:');
    resultsFiles.forEach((file, index) => {
      const stats = FileUtils.getFileStats(file);
      const isLatest = index === 0 ? ' (LATEST)' : '';
      console.log(`  ${index + 1}. ${path.basename(file)} - ${stats.date} ${stats.time}${isLatest}`);
    });
    console.log('');
  }

  /**
   * Show loaded results message
   */
  showLoadedResults(resultsPath: string): void {
    console.log(`✅ Auto-loaded latest file: ${path.basename(resultsPath)}`);
    console.log('');
    console.log('🚀 Ready to chat! Ask me anything about the datasheet.');
    console.log('💡 Try: "What are the power requirements?" or "Show me the timing specifications"');
    console.log('');
  }

  /**
   * Show no results message
   */
  showNoResultsMessage(): void {
    console.log('❌ No extraction results found. Please run the parser first.');
    console.log('   Use: npm run start <pdf-file> --use-llm');
  }

  /**
   * Show help information
   */
  showHelp(): void {
    console.log('');
    console.log('📚 Available Commands:');
    console.log('  help     - Show this help message');
    console.log('  load     - Load a different results file');
    console.log('  info     - Show information about current results');
    console.log('  clear    - Clear conversation history');
    console.log('  quit     - Exit the application');
    console.log('');
    console.log('💡 Example Questions:');
    console.log('  • "What are the power requirements?"');
    console.log('  • "Show me the timing specifications"');
    console.log('  • "What package options are available?"');
    console.log('  • "Analyze the temperature characteristics"');
    console.log('  • "What are the key design considerations?"');
    console.log('  • "Summarize the datasheet"');
    console.log('');
  }

  /**
   * Show current results information
   */
  showCurrentResultsInfo(results: any, resultsPath: string): void {
    if (!results) {
      console.log('❌ No results currently loaded');
      return;
    }

    console.log('');
    console.log('📊 Current Results Information:');
    console.log(`  File: ${path.basename(resultsPath)}`);
    console.log(`  Component: ${results.technical_data?.component_category?.primary || 'Unknown'} - ${results.technical_data?.component_category?.secondary || 'Unknown'}`);
    console.log(`  Confidence: ${results.technical_data?.component_category?.confidence ? Math.round(results.technical_data.component_category.confidence * 100) : 'Unknown'}%`);
    console.log(`  Extraction Date: ${results.extraction_timestamp || 'Unknown'}`);
    console.log(`  Tables: ${results.merged_content?.tables?.length || 0}`);
    console.log(`  Text Blocks: ${results.merged_content?.text_blocks?.length || 0}`);
    console.log(`  Parameters: ${results.technical_data?.parameters ? Object.keys(results.technical_data.parameters).length : 0}`);
    console.log(`  Validation Score: ${results.validation?.overall_score || 'Unknown'}/100`);
    console.log('');
  }

  /**
   * Show response from LLM
   */
  showResponse(response: string): void {
    console.log('');
    console.log('🤖 AI Response:');
    console.log('─'.repeat(50));
    console.log(response);
    console.log('─'.repeat(50));
    console.log('');
  }

  /**
   * Show error message
   */
  showError(message: string, details?: string): void {
    console.log('');
    console.log(`❌ Error: ${message}`);
    if (details) {
      console.log(`   Details: ${details}`);
    }
    console.log('');
  }

  /**
   * Show success message
   */
  showSuccess(message: string): void {
    console.log('');
    console.log(`✅ ${message}`);
    console.log('');
  }

  /**
   * Show processing message
   */
  showProcessing(message: string): void {
    console.log(`⏳ ${message}...`);
  }

  /**
   * Show section header
   */
  showSectionHeader(title: string): void {
    console.log('');
    console.log(`📋 ${title}`);
    console.log('─'.repeat(title.length + 3));
  }

  /**
   * Show list item
   */
  showListItem(index: number, text: string): void {
    console.log(`  ${index}. ${text}`);
  }

  /**
   * Show bullet point
   */
  showBullet(text: string): void {
    console.log(`  • ${text}`);
  }
}
