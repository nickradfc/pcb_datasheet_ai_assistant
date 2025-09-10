import { writeFile } from 'fs/promises';
import { join } from 'path';

/**
 * Extracted data from PDF (matches the structure from pdfExtractor)
 */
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

/**
 * LLM Content Extractor - converts PDF extracted data into LLM-consumable format
 */
export class LLMContentExtractor {
  private outputDirectory: string;

  constructor(outputDirectory: string = join(process.cwd(), 'results')) {
    this.outputDirectory = outputDirectory;
  }

  /**
   * Extract and save content in LLM-parsed format
   */
  async extractAndSave(content: ExtractedData): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const llmFileName = `llm-parsed-content-${timestamp}.txt`;
    const llmPath = join(this.outputDirectory, llmFileName);
    
    const llmContent = this.formatContent(content);
    
    await writeFile(llmPath, llmContent);
    console.log(`📝 LLM-parsed content saved to: ${llmPath}`);
    
    return llmPath;
  }

  /**
   * Format extracted data into LLM-consumable sections
   */
  private formatContent(content: ExtractedData): string {
    let llmContent = '';
    
    // Document header
    if (content.summary.manufacturer || content.summary.partNumber) {
      llmContent += 'SECTION: document_header\n';
      llmContent += 'DATA: ';
      if (content.summary.partNumber) {
        llmContent += content.summary.partNumber;
      }
      if (content.summary.manufacturer) {
        llmContent += `\n ${content.summary.manufacturer}`;
      }
      llmContent += '\n\n';
    }
    
    if (content.textContent) {
      // Simple approach: split by major section headers and create sections
      const sections = this.extractSimpleSections(content.textContent);
      
      for (const [sectionName, sectionContent] of sections) {
        llmContent += `SECTION: ${sectionName}\n`;
        llmContent += 'DATA: ';
        llmContent += sectionContent;
        llmContent += '\n\n';
      }
    }
    
    return llmContent;
  }

  /**
   * Simple section extraction - look for major headings and group content
   */
  private extractSimpleSections(textContent: string): Map<string, string> {
    const sections = new Map<string, string>();
    const lines = textContent.split('\n');
    
    // Look for major section headers (numbered sections, all caps, etc.)
    const majorHeaders = [
      /^\d+\.?\s+[A-Z][^.]*\.?$/,  // "1. Features", "2. Pin Descriptions"
      /^[A-Z\s]{10,}$/,            // "ELECTRICAL CHARACTERISTICS"
      /^Features?$/i,
      /^Pin\s+Descriptions?$/i,
      /^Electrical\s+Characteristics?$/i,
      /^Package/i,
      /^Description$/i,
      /^Specifications?$/i
    ];
    
    let currentSection = '';
    let currentContent: string[] = [];
    let generalContent: string[] = [];
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Check if this is a major section header
      const isHeader = majorHeaders.some(pattern => pattern.test(trimmedLine));
      
      if (isHeader && trimmedLine.length > 3) {
        // Save previous section
        if (currentSection && currentContent.length > 0) {
          sections.set(currentSection, currentContent.join('\n'));
        }
        
        // Start new section
        currentSection = this.cleanSectionName(trimmedLine);
        currentContent = [trimmedLine];
      } else if (currentSection) {
        // Add content to current section
        currentContent.push(line);
      } else {
        // No current section, add to general content
        generalContent.push(line);
      }
    }
    
    // Save last section
    if (currentSection && currentContent.length > 0) {
      sections.set(currentSection, currentContent.join('\n'));
    }
    
    // Add general content if any
    if (generalContent.length > 0) {
      sections.set('General Content', generalContent.join('\n'));
    }
    
    return sections;
  }

  /**
   * Clean up section names
   */
  private cleanSectionName(name: string): string {
    return name
      .replace(/^\d+\.?\s*/, '')  // Remove numbers
      .replace(/[^\w\s]/g, '')    // Remove special chars
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
}

export default LLMContentExtractor;
