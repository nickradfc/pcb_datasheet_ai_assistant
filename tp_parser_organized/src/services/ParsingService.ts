/**
 * Core parsing service that orchestrates the extraction process
 */

import { createWorker } from 'tesseract.js';
import {
  ExtractionResult,
  MergedResults,
  UniversalTechnicalData,
  ComponentCategory,
  ParserConfig
} from '../models/types';
import { PDFExtractor } from '../extractors/PDFExtractor';
import { ComponentClassifier } from '../classifiers/ComponentClassifier';
import { ParameterExtractor } from '../extractors/ParameterExtractor';
import { TableExtractor } from '../extractors/TableExtractor';
import { ValidationEngine } from '../validation/ValidationEngine';
import { LLMEnhancer } from '../enhancement/LLMEnhancer';
import { TextUtils } from '../utils/textUtils';
import { ValidationUtils } from '../utils/validationUtils';

export class ParsingService {
  private config: ParserConfig;
  private tesseractWorker?: any;
  
  // Core modules
  private pdfExtractor: PDFExtractor;
  private componentClassifier: ComponentClassifier;
  private parameterExtractor: ParameterExtractor;
  private tableExtractor: TableExtractor;
  private validationEngine: ValidationEngine;
  private llmEnhancer: LLMEnhancer;

  constructor(config: ParserConfig) {
    this.config = config;
    
    // Initialize core modules
    this.pdfExtractor = new PDFExtractor();
    this.componentClassifier = new ComponentClassifier();
    this.parameterExtractor = new ParameterExtractor();
    this.tableExtractor = new TableExtractor();
    this.validationEngine = new ValidationEngine();
    this.llmEnhancer = new LLMEnhancer(config.openaiApiKey ? new (require('openai').default)({ apiKey: config.openaiApiKey }) : undefined);
  }

  /**
   * Initialize Tesseract OCR
   */
  async initializeTesseract(): Promise<void> {
    try {
      this.tesseractWorker = await createWorker();
      await this.tesseractWorker.loadLanguage('eng');
      await this.tesseractWorker.initialize('eng');
      console.log("Tesseract OCR initialized successfully");
    } catch (error) {
      console.warn(`Tesseract OCR initialization failed: ${error}`);
    }
  }

  /**
   * Main parsing method implementing the three-phase approach
   */
  async parsePDF(pdfPath: string, useLLM: boolean = false): Promise<MergedResults> {
    console.log(`🚀 Starting Universal PDF parsing: ${pdfPath}`);
    
    try {
      // Ensure Tesseract OCR is initialized before extraction
      if (!this.tesseractWorker) {
        console.log("🔍 Initializing Tesseract OCR...");
        await this.initializeTesseract();
      }
      
      // Phase 1: Extract common patterns using multiple methods
      console.log("📋 Phase 1: Extracting common patterns...");
      const extractionResults = await this.extractCommonPatterns(pdfPath);
      
      // Phase 2: Classify component type and adapt parsing strategy
      console.log("🔍 Phase 2: Classifying component type...");
      const componentCategory = await this.classifyComponent(extractionResults);
      
      // Phase 3: Extract parameters using universal framework
      console.log("⚙️ Phase 3: Extracting parameters...");
      const technicalData = await this.extractParameters(extractionResults, componentCategory);
      
      // Debug: Check what's in technicalData
      console.log("🔍 Technical data structure:", {
        hasComponentSpecificData: !!technicalData.component_specific_data,
        componentSpecificKeys: technicalData.component_specific_data ? 
          Object.keys(technicalData.component_specific_data) : 'none'
      });
      
      // Merge all results
      let mergedResults = this.mergeResults(extractionResults, technicalData, pdfPath);
      
      // Extract tables using new table extractor
      const tableStructures = this.tableExtractor.extractTables(
        mergedResults.merged_content.text_blocks.map(block => block.text).join('\n')
      );
      
      // Convert TableStructure to TableData for compatibility
      const tables = tableStructures.map(structure => ({
        table_type: structure.table_type,
        headers: structure.headers,
        data: structure.rows.map(row => [
          row.parameter,
          row.min || '',
          row.typical || '',
          row.max || '',
          row.unit || '',
          row.conditions || ''
        ].filter(cell => cell !== '')),
        source_method: 'table_extractor',
        enhanced_data: structure.extracted_data
      }));
      
      mergedResults.merged_content.tables = tables;
      
      // Validate extraction quality
      const validation = this.validationEngine.validateExtraction(mergedResults);
      mergedResults.validation = validation;
      
      // Enhance with LLM if requested
      if (useLLM) {
        console.log('🤖 Enhancing extraction with LLM...');
        const enhancedData = await this.llmEnhancer.enhance(mergedResults);
        
        // CRITICAL: Ensure enhanced data preserves original structure
        if (enhancedData && enhancedData.technical_data) {
          console.log("🔒 Preserving enhanced technical data structure");
          console.log("📊 Component-specific data keys:", 
            Object.keys(enhancedData.technical_data.component_specific_data || {}));
        }
        
        // Use the enhanced results
        mergedResults = enhancedData;
      }
      
      console.log('✅ Universal parsing completed successfully');
      return mergedResults;
      
    } catch (error) {
      console.error('❌ Error in universal parsing:', error);
      throw error;
    }
  }

  /**
   * Phase 1: Extract common patterns using multiple methods
   */
  private async extractCommonPatterns(pdfPath: string): Promise<Record<string, ExtractionResult>> {
    const results: Record<string, ExtractionResult> = {};
    
    // Extract using multiple methods
    results.pdfParse = await this.pdfExtractor.extractWithPDFParse(pdfPath);
    results.pdf2pic = await this.pdfExtractor.extractWithPDF2Pic(pdfPath);
    results.tesseract = await this.pdfExtractor.extractWithTesseract(pdfPath, this.tesseractWorker);
    
    // Cross-validate results across methods
    console.log("🔍 Cross-validating extraction methods...");
    const crossValidation = this.validationEngine.validateCrossMethodConsistency(results);
    
    // Log cross-validation insights
    if (crossValidation.recommendations.length > 0) {
      console.log("📋 Cross-validation recommendations:");
      crossValidation.recommendations.forEach((rec: string) => console.log(`  • ${rec}`));
    }
    
    // Store cross-validation results for later use
    (results as any).cross_validation = crossValidation;
    
    return results;
  }

  /**
   * Phase 2: Classify component type and determine parsing strategy
   */
  private async classifyComponent(extractionResults: Record<string, ExtractionResult>): Promise<ComponentCategory> {
    const allText = TextUtils.getAllTextContent(extractionResults);
    return await this.componentClassifier.classifyComponent(allText);
  }

  /**
   * Phase 3: Extract parameters using universal framework
   */
  private async extractParameters(
    extractionResults: Record<string, ExtractionResult>, 
    componentCategory: ComponentCategory
  ): Promise<UniversalTechnicalData> {
    const allText = TextUtils.getAllTextContent(extractionResults);
    
    return await this.parameterExtractor.extractParameters(allText, componentCategory);
  }

  /**
   * Merge all extraction results into unified structure
   */
  private mergeResults(
    extractionResults: Record<string, ExtractionResult>,
    technicalData: UniversalTechnicalData,
    pdfPath: string
  ): MergedResults {
    const merged: MergedResults = {
      extraction_timestamp: new Date().toISOString(),
      pdf_path: pdfPath,
      merged_content: {
        tables: [],
        text_blocks: [],
        headers: []
      },
      extraction_methods: Object.keys(extractionResults),
      method_results: extractionResults,
      technical_data: technicalData,
      validation: {
        validation_timestamp: new Date().toISOString(),
        overall_score: 0,
        section_scores: {
          voltage_specs: 0,
          current_specs: 0,
          temperature_specs: 0,
          package_specs: 0,
          component_classification: 0,
          parameter_extraction: 0
        },
        warnings: [],
        recommendations: [],
        errors: []
      }
    };
    
    // Merge text blocks from all methods
    for (const [method, result] of Object.entries(extractionResults)) {
      if (result.text_blocks && result.text_blocks.length > 0) {
        merged.merged_content.text_blocks.push(...result.text_blocks);
      }
    }
    
    // Merge tables from all methods
    for (const [method, result] of Object.entries(extractionResults)) {
      if (result.tables && result.tables.length > 0) {
        merged.merged_content.tables.push(...result.tables);
      }
    }
    
    // Extract headers from text blocks
    merged.merged_content.headers = TextUtils.extractHeaders(merged.merged_content.text_blocks);
    
    return merged;
  }

  /**
   * Clean up resources
   */
  async cleanup(): Promise<void> {
    if (this.tesseractWorker) {
      await this.tesseractWorker.terminate();
    }
  }
}
