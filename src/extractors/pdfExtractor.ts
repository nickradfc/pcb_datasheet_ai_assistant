import * as fs from 'fs';
import * as path from 'path';
import pdfParse from 'pdf-parse';


interface ExtractedData {
  filename: string;
  extractionDate: string;
  totalPages: number;
  textContent: string;
  metadata: {
    title?: string;
    author?: string;
    subject?: string;
    creator?: string;
    producer?: string;
    creationDate?: string;
    modDate?: string;
  };
  summary: {
    manufacturer?: string;
    partNumber?: string;
    keySpecifications?: string[];
  };
}

class PDFExtractor {
  private inputPath: string;
  private outputDir: string;

  constructor(inputPath: string, outputDir: string) {
    this.inputPath = inputPath;
    this.outputDir = outputDir;
  }

  async extractData(): Promise<ExtractedData> {
    try {
      console.log(`Reading PDF file: ${this.inputPath}`);
      
      // Read the PDF file
      const dataBuffer = fs.readFileSync(this.inputPath);
      
      // Parse the PDF
      const pdfData = await pdfParse(dataBuffer);
      
      console.log(`PDF parsed successfully. Pages: ${pdfData.numpages}`);
      
      // Extract basic information
      const extractedData: ExtractedData = {
        filename: path.basename(this.inputPath),
        extractionDate: new Date().toISOString(),
        totalPages: pdfData.numpages,
        textContent: pdfData.text,
        metadata: {
          title: pdfData.info?.Title,
          author: pdfData.info?.Author,
          subject: pdfData.info?.Subject,
          creator: pdfData.info?.Creator,
          producer: pdfData.info?.Producer,
          creationDate: pdfData.info?.CreationDate,
          modDate: pdfData.info?.ModDate
        },
        summary: this.extractComponentSummary(pdfData.text)
      };

      return extractedData;
    } catch (error) {
      console.error('Error extracting PDF data:', error);
      throw error;
    }
  }

  private extractComponentSummary(text: string): ExtractedData['summary'] {
    const summary: ExtractedData['summary'] = {};
    
    // Try to identify manufacturer (common patterns)
    const manufacturerPatterns = [
      /(?:manufactured by|manufacturer|mfg|by)\s*:?\s*([A-Z][A-Za-z0-9\s&\.]+)/i,
      /([A-Z][A-Za-z0-9\s&\.]+)\s*(?:corporation|corp|inc|ltd|limited|electronics|semiconductor)/i
    ];

    for (const pattern of manufacturerPatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        summary.manufacturer = match[1].trim();
        break;
      }
    }

    // Try to identify part number
    const partNumberPatterns = [
      /(?:part number|part no|part#|model|type)\s*:?\s*([A-Z0-9\-_]+)/i,
      /([A-Z0-9]{3,}[A-Z0-9\-_]*)/g
    ];

    for (const pattern of partNumberPatterns) {
      const match = text.match(pattern);
      if (match && match[1] && match[1].length > 3) {
        summary.partNumber = match[1].trim();
        break;
      }
    }

    // Extract key specifications (look for common electrical parameters)
    const specPatterns = [
      /(?:voltage|current|resistance|capacitance|frequency|power|temperature)\s*:?\s*([0-9\.]+\s*[A-Za-zΩμμFHzW°C]+)/gi,
      /([0-9\.]+\s*[A-Za-zΩμμFHzW°C]+)/g
    ];

    const specs: string[] = [];
    for (const pattern of specPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        specs.push(...matches.slice(0, 10)); // Limit to first 10 specs
      }
    }

    if (specs.length > 0) {
      summary.keySpecifications = [...new Set(specs)].slice(0, 10); // Remove duplicates and limit
    }

    return summary;
  }

  async saveToJson(data: ExtractedData): Promise<void> {
    try {
      // Ensure output directory exists
      if (!fs.existsSync(this.outputDir)) {
        fs.mkdirSync(this.outputDir, { recursive: true });
      }

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const outputFilename = `extraction_${timestamp}.json`;
      const outputPath = path.join(this.outputDir, outputFilename);

      // Save the data
      fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
      
      console.log(`Data saved to: ${outputPath}`);
    } catch (error) {
      console.error('Error saving data to JSON:', error);
      throw error;
    }
  }

  async run(): Promise<void> {
    try {
      console.log('Starting PDF extraction...');
      
      // Extract data from PDF
      const extractedData = await this.extractData();
      
      // Save to JSON file
      await this.saveToJson(extractedData);
      
      console.log('PDF extraction completed successfully!');
      
      // Print summary
      console.log('\nExtraction Summary:');
      console.log(`- Manufacturer: ${extractedData.summary.manufacturer || 'Unknown'}`);
      console.log(`- Part Number: ${extractedData.summary.partNumber || 'Unknown'}`);
      console.log(`- Total Pages: ${extractedData.totalPages}`);
      console.log(`- Key Specifications Found: ${extractedData.summary.keySpecifications?.length || 0}`);
      
    } catch (error) {
      console.error('Extraction failed:', error);
      process.exit(1);
    }
  }
}

// Main execution
async function main() {
  const inputPath = '/Users/nick/Desktop/clone/pcb_datasheet_ai_assistant/tp_parser_man/input_files/chip.pdf';
  const outputDir = path.join(__dirname, '../../results');
  
  const extractor = new PDFExtractor(inputPath, outputDir);
  await extractor.run();
}

// Run if this file is executed directly
if (require.main === module) {
  main().catch(console.error);
}

export { PDFExtractor, ExtractedData };
