import { join, extname, basename } from 'path';
import { PDFExtractor } from './extractors/pdfExtractor';
import { LLMContentExtractor } from './extractors/llmContentExtractor';

/**
 * Simple PDF content extraction runner
 */
export class ExtractionRunner {
  private readonly inputDirectory = join(process.cwd(), 'input_files');
  private readonly outputDirectory = join(process.cwd(), 'results');

  /**
   * Process a single PDF file
   */
  async processPdf(pdfFileName: string): Promise<void> {
    const startTime = Date.now();
    const pdfPath = join(this.inputDirectory, pdfFileName);
    const fileName = basename(pdfPath, extname(pdfPath));
    
    console.log(`Processing: ${fileName}`);
    
    // Extract content information
    console.log('Extracting content information...');
    const contentExtractor = new PDFExtractor(pdfPath, this.outputDirectory);
    const content = await contentExtractor.extractData();
    
    console.log(`Content extracted: ${content.totalPages} pages, ${content.textContent.length} characters`);
    if (content.summary.manufacturer) {
      console.log(`Manufacturer: ${content.summary.manufacturer}`);
    }
    if (content.summary.partNumber) {
      console.log(`Part Number: ${content.summary.partNumber}`);
    }

    // Save JSON extracted result
    await contentExtractor.saveToJson(content);

    // Save LLM-parsed content for the assistant
    const llmExtractor = new LLMContentExtractor(this.outputDirectory);
    await llmExtractor.extractAndSave(content);
    
    const processingTime = Date.now() - startTime;
    console.log(`\nCompleted processing: ${fileName}`);
    console.log(`Processing time: ${(processingTime / 1000).toFixed(2)}s`);
  }

  async run(pdfFileName: string): Promise<void> {
    try {
      await this.processPdf(pdfFileName);
      console.log('\nExtraction completed successfully!');
    } catch (error) {
      console.error('\nFatal error during extraction:', error);
      process.exit(1);
    }
  }

}

async function main() {
  const runner = new ExtractionRunner();
  await runner.run('chip.pdf');
}

// Run if this file is executed directly
if (require.main === module) {
  main().catch(error => {
    console.error('Unhandled error:', error);
    process.exit(1);
  });
}

export default ExtractionRunner;