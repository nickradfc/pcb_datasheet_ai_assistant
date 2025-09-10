import { join, extname, basename } from 'path';
import { writeFile, readdir, stat } from 'fs/promises';
import { PDFExtractor, ExtractedData } from './extractors/pdfExtractor';
import { LLMContentExtractor } from './extractors/llmContentExtractor';

/**
 * Main orchestrator for PDF content extraction
 * This file coordinates the sequence of extraction operations
 */
export class ExtractionRunner {
  // Configuration settings
  private readonly inputDirectory = join(process.cwd(), 'input_files');
  private readonly outputDirectory = join(process.cwd(), 'results');

  constructor() {
    // Configuration is now inline
  }

  /**
   * Initialize the extraction system
   */
  async initialize(): Promise<void> {
    console.log('🚀 Initializing PDF Content Extraction System...');
    console.log('📋 Configuration:');
    console.log(`   - Input Directory: ${this.inputDirectory}`);
    console.log(`   - Output Directory: ${this.outputDirectory}`);
    console.log('✅ Initialization complete!\n');
  }

  /**
   * Process a single PDF file
   */
  async processPdfFile(pdfPath: string): Promise<{
    content?: ExtractedData;
    summary: {
      processingTime: number;
      fileSize: string;
    };
  }> {
    const startTime = Date.now();
    const fileName = basename(pdfPath, extname(pdfPath));
    const fileSize = await stat(pdfPath).then(stats => stats.size).catch(() => 0);
    
    console.log(`\n📄 Processing: ${fileName}`);
    console.log(`   File size: ${this.formatFileSize(fileSize)}`);
    
    let content: ExtractedData | undefined;

    try {
      // Step 1: Extract content information (text, metadata, component data)
      console.log('\n📝 Step 1: Extracting content information...');
      const contentExtractor = new PDFExtractor(pdfPath, this.outputDirectory);
      content = await contentExtractor.extractData();
      console.log(`   ✅ Content extracted: ${content.totalPages} pages, ${content.textContent.length} characters`);
      if (content.summary.manufacturer) {
        console.log(`   📋 Manufacturer: ${content.summary.manufacturer}`);
      }
      if (content.summary.partNumber) {
        console.log(`   🔢 Part Number: ${content.summary.partNumber}`);
      }

      const processingTime = Date.now() - startTime;
      
      // Save LLM-parsed content for the assistant
      if (content) {
        const llmExtractor = new LLMContentExtractor(this.outputDirectory);
        await llmExtractor.extractAndSave(content);
      }
      
      console.log(`\n✅ Completed processing: ${fileName}`);
      console.log(`   Processing time: ${(processingTime / 1000).toFixed(2)}s`);

      return {
        content,
        summary: {
          processingTime,
          fileSize: this.formatFileSize(fileSize)
        }
      };

    } catch (error) {
      console.error(`❌ Error processing ${fileName}:`, error);
      throw error;
    }
  }

  /**
   * Process a single PDF file by filename
   */
  async processPdfByName(pdfFileName: string): Promise<{
    result: {
      filePath: string;
      success: boolean;
      content?: ExtractedData;
      summary?: any;
      error?: string;
    };
    processingTime: number;
  }> {
    const startTime = Date.now();
    const pdfPath = join(this.inputDirectory, pdfFileName);
    
    // File existence will be checked by PDFExtractor
    
    console.log(`📄 Processing: ${pdfFileName}`);
    
    try {
      const result = await this.processPdfFile(pdfPath);
      const processingTime = Date.now() - startTime;
      
      console.log(`\n🎉 Processing complete!`);
      console.log(`📊 Summary:`);
      console.log(`   - Processing time: ${(processingTime / 1000).toFixed(2)}s`);
      console.log(`   - Results saved to: ${this.outputDirectory}`);
      
      return {
        result: {
          filePath: pdfPath,
          success: true,
          ...result
        },
        processingTime
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;
      console.error(`❌ Failed to process ${pdfFileName}:`, error);
      
      return {
        result: {
          filePath: pdfPath,
          success: false,
          error: error instanceof Error ? error.message : String(error)
        },
        processingTime
      };
    }
  }

  /**
   * Process all PDF files in the input directory (kept for backward compatibility)
   */
  async processAllPdfs(): Promise<{
    results: Array<{
      filePath: string;
      success: boolean;
      content?: ExtractedData;
      summary?: any;
      error?: string;
    }>;
    totalProcessed: number;
    totalTime: number;
  }> {
    const startTime = Date.now();
    
    console.log(`🔍 Scanning for PDF files in: ${this.inputDirectory}`);
    const files = await readdir(this.inputDirectory);
    const pdfFiles = files
      .filter(file => extname(file).toLowerCase() === '.pdf')
      .map(file => join(this.inputDirectory, file));
    
    if (pdfFiles.length === 0) {
      console.log('❌ No PDF files found in input directory');
      return {
        results: [],
        totalProcessed: 0,
        totalTime: 0
      };
    }

    console.log(`📚 Found ${pdfFiles.length} PDF file(s) to process`);
    
    const results = [];

    for (const pdfPath of pdfFiles) {
      try {
        const result = await this.processPdfFile(pdfPath);
        results.push({
          filePath: pdfPath,
          success: true,
          ...result
        });
      } catch (error) {
        console.error(`❌ Failed to process ${pdfPath}:`, error);
        results.push({
          filePath: pdfPath,
          success: false,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }

    const totalTime = Date.now() - startTime;

    console.log('\n🎉 Batch processing complete!');
    console.log(`📊 Summary:`);
    console.log(`   - Files processed: ${results.filter(r => r.success).length}/${pdfFiles.length}`);
    console.log(`   - Total processing time: ${(totalTime / 1000).toFixed(2)}s`);
    console.log(`   - Results saved to: ${this.outputDirectory}`);

    return {
      results,
      totalProcessed: results.filter(r => r.success).length,
      totalTime
    };
  }

  /**
   * Save extraction results to a JSON file
   */
  async saveResults(results: any): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const resultsFileName = `extraction-results-${timestamp}.json`;
    const resultsPath = join(this.outputDirectory, resultsFileName);
    
    const reportData = {
      timestamp: new Date().toISOString(),
      config: {
        inputDirectory: this.inputDirectory,
        outputDirectory: this.outputDirectory
      },
      results: results
    };

    await writeFile(resultsPath, JSON.stringify(reportData, null, 2));
    console.log(`📝 Results saved to: ${resultsPath}`);
    
    return resultsPath;
  }


  /**
   * Format file size in human readable format
   */
  private formatFileSize(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    const size = (bytes / Math.pow(1024, i)).toFixed(2);
    
    return `${size} ${sizes[i]}`;
  }


  /**
   * Run extraction for a single PDF file
   */
  async runSingle(pdfFileName: string): Promise<void> {
    try {
      // Step 1: Initialize
      await this.initialize();
      
      // Step 2: Process the specific PDF
      const result = await this.processPdfByName(pdfFileName);
      
      // Step 3: Save results
      await this.saveResults(result);
      
      console.log('\n🎊 Extraction completed successfully!');
      
    } catch (error) {
      console.error('\n💥 Fatal error during extraction:', error);
      process.exit(1);
    }
  }

  /**
   * Run the complete extraction pipeline (kept for backward compatibility)
   */
  async run(): Promise<void> {
    try {
      // Step 1: Initialize
      await this.initialize();
      
      // Step 2: Process all PDFs
      const results = await this.processAllPdfs();
      
      // Step 3: Save results
      await this.saveResults(results);
      
      console.log('\n🎊 All operations completed successfully!');
      
    } catch (error) {
      console.error('\n💥 Fatal error during extraction:', error);
      process.exit(1);
    }
  }
}

/**
 * CLI entry point
 */
async function main() {
  const args = process.argv.slice(2);
  
  // Check for help flag
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
📄 PDF Content Extraction Tool

Usage: npm start <pdf-filename>

This tool extracts content information (text, metadata, component specs) 
from a PDF datasheet located in the input_files/ directory.

Arguments:
  pdf-filename          Name of the PDF file in input_files/ directory

Examples:
  npm start chip.pdf
  npm start datasheet.pdf
  npm start my-component.pdf

Note: 
- Input files must be in input_files/ directory
- Results are always saved to results/ directory
    `);
    process.exit(0);
  }
  
  // Expect exactly one argument: the PDF filename
  if (args.length !== 1) {
    console.error('❌ Error: Please provide exactly one argument - the PDF filename');
    console.error('Usage: npm start <pdf-filename>');
    console.error('Example: npm start chip.pdf');
    process.exit(1);
  }
  
  const pdfFileName = args[0];
  
  // Validate filename ends with .pdf
  if (!pdfFileName.toLowerCase().endsWith('.pdf')) {
    console.error('❌ Error: File must be a PDF (.pdf extension)');
    process.exit(1);
  }

  const runner = new ExtractionRunner();
  await runner.runSingle(pdfFileName);
}

// Run if this file is executed directly
if (require.main === module) {
  main().catch(error => {
    console.error('💥 Unhandled error:', error);
    process.exit(1);
  });
}

export default ExtractionRunner;