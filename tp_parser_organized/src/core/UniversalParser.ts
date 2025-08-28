/**
 * Universal Parser for Technical Datasheets
 * Simplified version using service layer architecture
 */

import { ParserConfig, MergedResults } from '../models/types';
import { ParsingService } from '../services/ParsingService';
import { ResultsService } from '../services/ResultsService';
import { FileUtils } from '../utils/fileUtils';

export class UniversalParser {
  private config: ParserConfig;
  private parsingService: ParsingService;

  constructor(config: ParserConfig) {
    this.config = config;
    
    // Ensure results directory exists
    FileUtils.ensureDirectory(this.config.resultsDir);
    
    // Initialize parsing service
    this.parsingService = new ParsingService(config);
  }

  /**
   * Main parsing method
   */
  public async parsePDF(pdfPath: string, useLLM: boolean = false): Promise<MergedResults> {
    try {
      // Parse PDF using the service
      const results = await this.parsingService.parsePDF(pdfPath, useLLM);
      
      // Save results with metadata
      const resultsPath = await ResultsService.saveResultsWithMetadata(
        results, 
        this.config.resultsDir, 
        pdfPath
      );
      
      // Display comprehensive results
      this.displayResults(results);
      
      return results;
      
    } catch (error) {
      console.error('❌ Error in universal parsing:', error);
      throw error;
    } finally {
      // Cleanup resources
      await this.parsingService.cleanup();
    }
  }

  /**
   * Display comprehensive parsing results
   */
  private displayResults(results: MergedResults): void {
    // Display summary
    ResultsService.displaySummary(results);
    
    // Display validation details
    ResultsService.displayValidationDetails(results);
    
    // Display component analysis
    ResultsService.displayComponentAnalysis(results);
    
    // Display data quality assessment
    ResultsService.displayDataQuality(results);
    
    // Display method comparison
    ResultsService.displayMethodComparison(results);
  }

  /**
   * Clean up resources
   */
  public async cleanup(): Promise<void> {
    await this.parsingService.cleanup();
  }
}
