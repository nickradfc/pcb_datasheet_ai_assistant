/**
 * CLI service for handling command-line operations and user input
 */

import { ParserConfig } from '../models/types';
import { FileUtils } from '../utils/fileUtils';

export interface CLIOptions {
  pdfPath: string;
  pdfUrl?: string;
  useLLM: boolean;
  resultsDir: string;
  verbose: boolean;
  outputFormat: 'json' | 'text' | 'both';
}

export class CLIService {
  /**
   * Parse command line arguments and validate input
   */
  static parseArguments(args: string[]): CLIOptions {
    const options: CLIOptions = {
      pdfPath: '',
      pdfUrl: undefined,
      useLLM: false,
      resultsDir: './results',
      verbose: false,
      outputFormat: 'json'
    };

    // Parse positional and flag arguments
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      
      // Handle --pdf=url format
      if (arg.startsWith('--pdf=')) {
        options.pdfUrl = arg.substring(6); // Remove '--pdf=' prefix (6 characters)
        continue;
      }
      
      switch (arg) {
        case '--pdf':
          if (i + 1 < args.length) {
            options.pdfUrl = args[++i];
          }
          break;
        case '--use-llm':
          options.useLLM = true;
          break;
        case '--verbose':
        case '-v':
          options.verbose = true;
          break;
        case '--results-dir':
        case '-r':
          if (i + 1 < args.length) {
            options.resultsDir = args[++i];
          }
          break;
        case '--output-format':
        case '-f':
          if (i + 1 < args.length) {
            const format = args[++i];
            if (format === 'json' || format === 'text' || format === 'both') {
              options.outputFormat = format;
            }
          }
          break;
        case '--help':
        case '-h':
          this.displayHelp();
          process.exit(0);
          break;
        default:
          // First non-flag argument is the PDF path (local file)
          if (!arg.startsWith('-') && !options.pdfPath) {
            options.pdfPath = arg;
          }
          break;
      }
    }

    return options;
  }

  /**
   * Validate CLI options and return configuration
   */
  static validateOptions(options: CLIOptions): ParserConfig {
    // Validate that either PDF path or URL is provided
    if (!options.pdfPath && !options.pdfUrl) {
      console.error('❌ Either PDF file path or --pdf URL is required');
      this.displayUsage();
      process.exit(1);
    }

    // If local file is provided, validate it exists
    if (options.pdfPath && !FileUtils.fileExists(options.pdfPath)) {
      console.error(`❌ PDF file not found: ${options.pdfPath}`);
      process.exit(1);
    }

    // Validate LLM usage
    if (options.useLLM && !process.env.OPENAI_API_KEY) {
      console.error('❌ LLM enhancement requested but OPENAI_API_KEY not set');
      console.log('Please set the OPENAI_API_KEY environment variable or remove --use-llm flag');
      process.exit(1);
    }

    // Ensure results directory exists
    FileUtils.ensureDirectory(options.resultsDir);

    return {
      openaiApiKey: options.useLLM ? process.env.OPENAI_API_KEY : undefined,
      resultsDir: options.resultsDir
    };
  }

  /**
   * Display usage information
   */
  static displayUsage(): void {
    console.log('Usage: npm start <pdf-file> [options]');
    console.log('   or: npm start --pdf=<url> [options]');
    console.log('');
    console.log('Options:');
    console.log('  --pdf <url>            Download and parse PDF from URL');
    console.log('  --use-llm              Enable LLM enhancement (requires OPENAI_API_KEY)');
    console.log('  --verbose, -v          Enable verbose output');
    console.log('  --results-dir, -r      Specify results directory (default: ./results)');
    console.log('  --output-format, -f    Output format: json, text, or both (default: json)');
    console.log('  --help, -h             Display this help message');
    console.log('');
    console.log('Environment Variables:');
    console.log('  OPENAI_API_KEY         OpenAI API key for LLM enhancement');
    console.log('');
    console.log('Examples:');
    console.log('  npm start datasheet.pdf --use-llm');
    console.log('  npm start --pdf=https://example.com/datasheet.pdf --use-llm');
    console.log('  npm start datasheet.pdf --verbose --output-format both');
    console.log('  npm start --pdf=https://example.com/datasheet.pdf -r ./custom-results');
  }

  /**
   * Display help information
   */
  static displayHelp(): void {
    console.log('🤖 Universal PDF Parser for Technical Datasheets');
    console.log('================================================');
    console.log('');
    console.log('This tool extracts technical specifications from PDF datasheets using multiple methods:');
    console.log('• PDF text extraction');
    console.log('• OCR with Tesseract');
    console.log('• Image-based extraction');
    console.log('• LLM enhancement (optional)');
    console.log('');
    console.log('The parser automatically:');
    console.log('• Detects component types');
    console.log('• Extracts voltage, current, temperature, and package specifications');
    console.log('• Identifies component-specific parameters');
    console.log('• Validates extraction quality');
    console.log('• Cross-validates results across methods');
    console.log('');
    this.displayUsage();
  }

  /**
   * Display startup information
   */
  static displayStartupInfo(options: CLIOptions, config: ParserConfig): void {
    console.log('🚀 Universal PDF Parser Starting...');
    if (options.pdfUrl) {
      console.log(`📄 PDF URL: ${options.pdfUrl}`);
      console.log(`📁 Local File: Will be downloaded to temp directory`);
    } else {
      console.log(`📄 PDF File: ${options.pdfPath}`);
    }
    console.log(`🤖 LLM Enhancement: ${options.useLLM ? 'Enabled' : 'Disabled'}`);
    console.log(`📁 Results Directory: ${config.resultsDir}`);
    console.log(`📊 Output Format: ${options.outputFormat}`);
    if (options.verbose) {
      console.log(`🔍 Verbose Mode: Enabled`);
    }
    console.log('');
  }

  /**
   * Display completion message
   */
  static displayCompletionMessage(resultsPath: string): void {
    console.log('');
    console.log('✅ Parsing completed successfully!');
    console.log(`📁 Results saved to: ${resultsPath}`);
    console.log('');
    console.log('💡 Next steps:');
    console.log('  • Review the extracted data in the results file');
    console.log('  • Use the LLM CLI for interactive analysis: npm run llm-cli');
    console.log('  • Check validation scores and recommendations');
    console.log('');
  }

  /**
   * Handle errors gracefully
   */
  static handleError(error: any, options: CLIOptions): void {
    console.error('❌ Error during parsing:', error);
    
    if (options.verbose) {
      console.error('Stack trace:', error.stack);
    }
    
    console.log('');
    console.log('💡 Troubleshooting tips:');
    console.log('  • Ensure the PDF file is not corrupted');
    console.log('  • Check if the PDF contains searchable text');
    console.log('  • Verify file permissions');
    console.log('  • Try with --verbose flag for more details');
    
    process.exit(1);
  }
}
