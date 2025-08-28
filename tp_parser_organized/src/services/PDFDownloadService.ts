/**
 * Service for downloading PDFs from URLs
 */

import axios from 'axios';
import * as fs from 'fs-extra';
import * as path from 'path';
import * as os from 'os';

export class PDFDownloadService {
  private tempDir: string;

  constructor() {
    // Create a unique temp directory for this session
    this.tempDir = path.join(os.tmpdir(), `pdf_parser_${Date.now()}`);
  }

  /**
   * Download PDF from URL and save to temporary file
   */
  async downloadPDF(url: string): Promise<string> {
    try {
      console.log(`📥 Downloading PDF from: ${url}`);
      
      // Ensure temp directory exists
      await fs.ensureDir(this.tempDir);
      
      // Generate filename from URL
      const filename = this.generateFilenameFromURL(url);
      const filePath = path.join(this.tempDir, filename);
      
      // Download the file
      const response = await axios({
        method: 'GET',
        url: url,
        responseType: 'stream',
        timeout: 60000, // 60 second timeout
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; PDF-Parser/1.0)'
        }
      });

      // Validate content type
      const contentType = response.headers['content-type'];
      if (!contentType || !contentType.includes('application/pdf')) {
        console.warn(`⚠️ Warning: Content-Type is ${contentType}, expected application/pdf`);
      }

      // Save file to disk
      const writer = fs.createWriteStream(filePath);
      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', () => {
          console.log(`✅ PDF downloaded successfully to: ${filePath}`);
          resolve(filePath);
        });
        writer.on('error', reject);
      });

    } catch (error) {
      console.error(`❌ Failed to download PDF from ${url}:`, error);
      throw new Error(`Failed to download PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate a filename from URL
   */
  private generateFilenameFromURL(url: string): string {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const filename = path.basename(pathname);
      
      // If filename has extension, use it
      if (filename && filename.includes('.')) {
        return filename;
      }
      
      // Otherwise generate a name with timestamp
      return `downloaded_${Date.now()}.pdf`;
    } catch {
      // Fallback if URL parsing fails
      return `downloaded_${Date.now()}.pdf`;
    }
  }

  /**
   * Clean up temporary files
   */
  async cleanup(): Promise<void> {
    try {
      if (await fs.pathExists(this.tempDir)) {
        await fs.remove(this.tempDir);
        console.log(`🧹 Cleaned up temporary directory: ${this.tempDir}`);
      }
    } catch (error) {
      console.warn(`⚠️ Warning: Failed to clean up temp directory: ${error}`);
    }
  }

  /**
   * Get the temporary directory path
   */
  getTempDir(): string {
    return this.tempDir;
  }
}
