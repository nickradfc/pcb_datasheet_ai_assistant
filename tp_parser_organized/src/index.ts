#!/usr/bin/env node

/**
 * Universal PDF Parser for Technical Datasheets
 * Entry point for the command-line interface
 */

import { UniversalParser } from './core/UniversalParser';
import { CLIService, CLIOptions } from './cli/CLIService';
import { ResultsService } from './services/ResultsService';
import { PDFDownloadService } from './services/PDFDownloadService';

async function main() {
  let pdfDownloadService: PDFDownloadService | undefined;
  let localPdfPath: string | undefined;

  try {
    // Parse command line arguments
    const args = process.argv.slice(2);
    const options = CLIService.parseArguments(args);
    
    // Validate options and get configuration
    const config = CLIService.validateOptions(options);
    
    // Display startup information
    CLIService.displayStartupInfo(options, config);

    // Handle URL-based PDF if provided
    if (options.pdfUrl) {
      pdfDownloadService = new PDFDownloadService();
      localPdfPath = await pdfDownloadService.downloadPDF(options.pdfUrl);
    } else {
      localPdfPath = options.pdfPath;
    }

    // Create parser instance
    const parser = new UniversalParser(config);
    
    // Parse PDF using the local path (either original or downloaded)
    const results = await parser.parsePDF(localPdfPath!, options.useLLM);
    
    // Display completion message
    CLIService.displayCompletionMessage(config.resultsDir);
    
    // Cleanup
    await parser.cleanup();
    
  } catch (error) {
    // Get options for error handling (even if parsing failed)
    const args = process.argv.slice(2);
    const options = CLIService.parseArguments(args);
    
    // Handle error with proper context
    CLIService.handleError(error, options);
  } finally {
    // Always cleanup downloaded files
    if (pdfDownloadService) {
      await pdfDownloadService.cleanup();
    }
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run main function
main().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});