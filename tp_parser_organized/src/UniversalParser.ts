/**
 * Universal Parser for Technical Datasheets
 * Phase 1: Common patterns (voltage, current, temperature, package)
 * Phase 2: Component type detection and adaptive parsing
 * Phase 3: Universal parameter extraction framework
 */

import * as fs from 'fs-extra';
import * as path from 'path';
import { createWorker } from 'tesseract.js';
import OpenAI from 'openai';
import {
  ExtractionResult,
  MergedResults,
  UniversalTechnicalData,
  ComponentCategory,
  TableData,
  PageContent,
  TextBlock,
  ParserConfig
} from './types.js';
import { PDFExtractor } from './extractors/PDFExtractor.js';
import { ComponentClassifier } from './classifiers/ComponentClassifier.js';
import { ParameterExtractor } from './extractors/ParameterExtractor.js';
import { TableExtractor } from './extractors/TableExtractor.js';
import { ValidationEngine } from './validation/ValidationEngine.js';
import { LLMEnhancer } from './enhancement/LLMEnhancer.js';

export class UniversalParser {
  private config: ParserConfig;
  private openai?: OpenAI;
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
    
    // Ensure results directory exists
    fs.ensureDirSync(this.config.resultsDir);
    
    // Initialize OpenAI if API key provided
    if (this.config.openaiApiKey) {
      this.openai = new OpenAI({
        apiKey: this.config.openaiApiKey
      });
      console.log("OpenAI API configured");
    }
    
    // Initialize core modules
    this.pdfExtractor = new PDFExtractor();
    this.componentClassifier = new ComponentClassifier();
    this.parameterExtractor = new ParameterExtractor();
    this.tableExtractor = new TableExtractor();
    this.validationEngine = new ValidationEngine();
    this.llmEnhancer = new LLMEnhancer(this.openai);
  }

  private async initializeTesseract(): Promise<void> {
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
  public async parsePDF(pdfPath: string, useLLM: boolean = false): Promise<MergedResults> {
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
      
      // Extract tables using universal approach
      const tableStructures = this.tableExtractor.extractTables(
        mergedResults.merged_content.text_blocks.map(block => block.text).join('\n')
      );
      
      // Convert TableStructure to TableData format
      const tables = tableStructures.map(structure => ({
        table_type: structure.table_type,
        headers: structure.headers,
        data: structure.rows.map(row => [
          row.parameter,
          row.min || '',
          row.typical || '',
          row.max || '',
          row.unit || '',
          row.conditions || '',
          row.notes || ''
        ]),
        source_method: 'table_extractor'
      }));
      
      mergedResults.merged_content.tables = tables;
      
      // Validate extraction quality
      const validation = this.validationEngine.validateExtraction(mergedResults);
      mergedResults.validation = validation;
      
      // Enhance with LLM if requested
      if (useLLM && this.openai) {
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
      
      // Save results
      await this.saveResults(mergedResults, pdfPath);
      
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
    const allText = this.getAllTextContent(extractionResults);
    return await this.componentClassifier.classifyComponent(allText);
  }

  /**
   * Phase 3: Extract parameters using universal framework
   */
  private async extractParameters(
    extractionResults: Record<string, ExtractionResult>, 
    componentCategory: ComponentCategory
  ): Promise<UniversalTechnicalData> {
    const allText = this.getAllTextContent(extractionResults);
    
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
    const headers = new Set<string>();
    merged.merged_content.text_blocks.forEach(block => {
      if (block.text) {
        const lines = block.text.split('\n');
        lines.forEach(line => {
          const trimmed = line.trim();
          if (trimmed.length > 0 && trimmed.length < 100 && /^[A-Z][A-Z\s\-]+$/.test(trimmed)) {
            headers.add(trimmed);
          }
        });
      }
    });
    merged.merged_content.headers = Array.from(headers);
    
    return merged;
  }

  /**
   * Get concatenated text content from all extraction methods
   */
  private getAllTextContent(extractionResults: Record<string, ExtractionResult>): string {
    const allText: string[] = [];
    
    Object.values(extractionResults).forEach(result => {
      if (result.text_blocks && Array.isArray(result.text_blocks)) {
        result.text_blocks.forEach(block => {
          if (block.text) {
            allText.push(block.text);
          }
        });
      }
    });
    
    return allText.join('\n');
  }

  /**
   * Save results to JSON file
   */
  private async saveResults(results: MergedResults, pdfPath: string): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `extraction_${timestamp}.json`;
    const outputPath = path.join(this.config.resultsDir, filename);

    // Debug: Check what's being saved
    console.log("💾 Saving results with structure:", {
      hasTechnicalData: !!results.technical_data,
      hasComponentSpecificData: !!results.technical_data?.component_specific_data,
      componentSpecificKeys: results.technical_data?.component_specific_data ? 
        Object.keys(results.technical_data.component_specific_data) : 'none',
      technicalDataKeys: results.technical_data ? Object.keys(results.technical_data) : 'none'
    });

    await fs.writeJson(outputPath, results, { spaces: 2 });
    console.log(`💾 Results saved to: ${outputPath}`);
  }

  /**
   * Assess overall data quality based on extracted content
   */
  private assessDataQuality(technicalData: UniversalTechnicalData): string {
    const paramCount = Object.keys(technicalData.parameters).length;
    const voltageCount = technicalData.voltage_specs.length;
    const currentCount = technicalData.current_specs.length;
    const tempCount = technicalData.temperature_specs.length;
    const packageCount = technicalData.package_specs.length;
    
    const totalSpecs = voltageCount + currentCount + tempCount + packageCount;
    
    if (totalSpecs === 0 && paramCount === 0) return 'poor';
    if (totalSpecs < 3 || paramCount < 5) return 'fair';
    if (totalSpecs < 6 || paramCount < 10) return 'good';
    return 'excellent';
  }

  /**
   * Identify missing sections based on component type
   */
  private identifyMissingSections(technicalData: UniversalTechnicalData): string[] {
    const missing: string[] = [];
    
    if (technicalData.voltage_specs.length === 0) missing.push('voltage_specifications');
    if (technicalData.current_specs.length === 0) missing.push('current_specifications');
    if (technicalData.temperature_specs.length === 0) missing.push('temperature_specifications');
    if (technicalData.package_specs.length === 0) missing.push('package_specifications');
    
    if (Object.keys(technicalData.parameters).length === 0) missing.push('general_parameters');
    
    return missing;
  }

  /**
   * Generate extraction notes based on method results
   */
  private generateExtractionNotes(extractionResults: Record<string, ExtractionResult>): string[] {
    const notes: string[] = [];
    
    Object.entries(extractionResults).forEach(([method, result]) => {
      if (result.error) {
        notes.push(`${method} extraction failed: ${result.error}`);
      }
      if (result.tables && result.tables.length > 0) {
        notes.push(`${method} extracted ${result.tables.length} tables`);
      }
      if (result.text_blocks && result.text_blocks.length > 0) {
        notes.push(`${method} extracted ${result.text_blocks.length} text blocks`);
      }
    });
    
    return notes;
  }

  /**
   * Clean up resources
   */
  public async cleanup(): Promise<void> {
    if (this.tesseractWorker) {
      await this.tesseractWorker.terminate();
    }
  }
}
