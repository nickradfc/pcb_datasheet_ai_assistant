/**
 * File utility functions for the datasheet parser
 */

import * as fs from 'fs-extra';
import * as path from 'path';

export class FileUtils {
  /**
   * Ensure a directory exists, creating it if necessary
   */
  static ensureDirectory(dirPath: string): void {
    fs.ensureDirSync(dirPath);
  }

  /**
   * Check if a file exists
   */
  static fileExists(filePath: string): boolean {
    return fs.existsSync(filePath);
  }

  /**
   * Get available extraction result files from a directory
   */
  static async getAvailableResults(resultsDir: string): Promise<string[]> {
    try {
      const files = await fs.readdir(resultsDir);
      const jsonFiles = files
        .filter(file => file.endsWith('.json'))
        .map(file => path.join(resultsDir, file))
        .sort((a, b) => {
          const statsA = fs.statSync(a);
          const statsB = fs.statSync(b);
          return statsB.mtime.getTime() - statsA.mtime.getTime();
        });
      return jsonFiles;
    } catch (error) {
      console.warn(`Could not read results directory: ${error}`);
      return [];
    }
  }

  /**
   * Load results from a JSON file
   */
  static async loadResults(filePath: string): Promise<any> {
    try {
      return await fs.readJson(filePath);
    } catch (error) {
      console.error(`Error loading results from ${filePath}:`, error);
      throw error;
    }
  }

  /**
   * Save results to a JSON file with timestamp
   */
  static async saveResults(results: any, resultsDir: string, pdfPath: string): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `extraction_${timestamp}.json`;
    const outputPath = path.join(resultsDir, filename);

    await fs.writeJson(outputPath, results, { spaces: 2 });
    console.log(`💾 Results saved to: ${outputPath}`);
    return outputPath;
  }

  /**
   * Get file statistics for display
   */
  static getFileStats(filePath: string): { date: string; time: string; size: string } {
    const stats = fs.statSync(filePath);
    return {
      date: stats.mtime.toLocaleDateString(),
      time: stats.mtime.toLocaleTimeString(),
      size: this.formatFileSize(stats.size)
    };
  }

  /**
   * Format file size in human readable format
   */
  private static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
