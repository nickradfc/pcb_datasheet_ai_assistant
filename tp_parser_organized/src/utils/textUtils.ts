/**
 * Text utility functions for the datasheet parser
 */

export class TextUtils {
  /**
   * Get concatenated text content from all extraction methods
   */
  static getAllTextContent(extractionResults: Record<string, any>): string {
    const allText: string[] = [];
    
    Object.values(extractionResults).forEach(result => {
      if (result.text_blocks && Array.isArray(result.text_blocks)) {
        result.text_blocks.forEach((block: any) => {
          if (block.text) {
            allText.push(block.text);
          }
        });
      }
    });
    
    return allText.join('\n');
  }

  /**
   * Extract headers from text blocks
   */
  static extractHeaders(textBlocks: any[]): string[] {
    const headers = new Set<string>();
    
    textBlocks.forEach(block => {
      if (block.text) {
        const lines = block.text.split('\n');
        lines.forEach((line: string) => {
          const trimmed = line.trim();
          if (trimmed.length > 0 && trimmed.length < 100 && /^[A-Z][A-Z\s\-]+$/.test(trimmed)) {
            headers.add(trimmed);
          }
        });
      }
    });
    
    return Array.from(headers);
  }

  /**
   * Clean and normalize text for processing
   */
  static normalizeText(text: string): string {
    return text
      .replace(/\s+/g, ' ')           // Normalize whitespace
      .replace(/[^\w\s\-.,;:()]/g, '') // Remove special characters
      .trim();
  }

  /**
   * Split text into meaningful chunks
   */
  static splitIntoChunks(text: string, maxChunkSize: number = 1000): string[] {
    const chunks: string[] = [];
    const sentences = text.split(/[.!?]+/);
    let currentChunk = '';

    for (const sentence of sentences) {
      if ((currentChunk + sentence).length > maxChunkSize && currentChunk.length > 0) {
        chunks.push(currentChunk.trim());
        currentChunk = sentence;
      } else {
        currentChunk += (currentChunk ? '. ' : '') + sentence;
      }
    }

    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }

  /**
   * Find patterns in text using regex
   */
  static findPatterns(text: string, patterns: RegExp[]): string[][] {
    const matches: string[][] = [];
    
    patterns.forEach(pattern => {
      const found = text.match(pattern);
      if (found) {
        matches.push(found);
      }
    });
    
    return matches;
  }

  /**
   * Extract numeric values with units from text
   */
  static extractNumericValues(text: string): Array<{ value: number; unit: string; context: string }> {
    const numericPattern = /([\d.]+)\s*([A-Za-z%]+)/g;
    const matches: Array<{ value: number; unit: string; context: string }> = [];
    let match;

    while ((match = numericPattern.exec(text)) !== null) {
      const value = parseFloat(match[1]);
      const unit = match[2];
      const context = text.substring(Math.max(0, match.index - 20), match.index + 30);
      
      matches.push({ value, unit, context: context.trim() });
    }

    return matches;
  }
}
