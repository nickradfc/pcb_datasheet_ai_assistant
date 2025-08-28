/**
 * Service for handling parsing results, display, and analysis
 */

import { MergedResults, UniversalTechnicalData } from '../models/types';
import { ValidationUtils } from '../utils/validationUtils';
import { FileUtils } from '../utils/fileUtils';

export class ResultsService {
  /**
   * Display comprehensive extraction summary
   */
  static displaySummary(results: MergedResults): void {
    console.log('');
    console.log('📊 Extraction Summary:');
    console.log(`  • Component: ${results.technical_data.component_category.primary} - ${results.technical_data.component_category.secondary}`);
    console.log(`  • Confidence: ${Math.round(results.technical_data.component_category.confidence * 100)}%`);
    console.log(`  • Tables: ${results.merged_content.tables.length}`);
    console.log(`  • Text blocks: ${results.merged_content.text_blocks.length}`);
    console.log(`  • Technical parameters: ${Object.keys(results.technical_data.parameters || {}).length}`);
    console.log(`  • Overall Score: ${results.validation.overall_score}/100`);
  }

  /**
   * Display validation details and warnings
   */
  static displayValidationDetails(results: MergedResults): void {
    // Display validation details
    if (results.validation.warnings.length > 0) {
      console.log('');
      console.log('⚠️  Warnings:');
      results.validation.warnings.forEach(warning => console.log(`  • ${warning}`));
    }
    
    if (results.validation.recommendations.length > 0) {
      console.log('');
      console.log('💡 Recommendations:');
      results.validation.recommendations.forEach(rec => console.log(`  • ${rec}`));
    }
    
    // Display cross-validation insights if available
    if ((results as any).cross_validation) {
      const cv = (results as any).cross_validation;
      console.log('');
      console.log('🔍 Cross-Method Validation:');
      console.log(`  • Data Consistency: ${cv.consistency_level || 'Unknown'}`);
      console.log(`  • Best Method: ${cv.best_method || 'Unknown'}`);
      if (cv.recommendations && cv.recommendations.length > 0) {
        cv.recommendations.forEach((rec: string) => console.log(`  • ${rec}`));
      }
    }
  }

  /**
   * Display component-specific data analysis
   */
  static displayComponentAnalysis(results: MergedResults): void {
    const techData = results.technical_data;
    
    console.log('');
    console.log('🔧 Component Analysis:');
    
    // Voltage specifications
    if (techData.voltage_specs && techData.voltage_specs.length > 0) {
      console.log('  📊 Voltage Specifications:');
      techData.voltage_specs.forEach((spec, index) => {
        console.log(`    ${index + 1}. ${spec.parameter}: ${spec.value}${spec.unit}`);
      });
    }
    
    // Current specifications
    if (techData.current_specs && techData.current_specs.length > 0) {
      console.log('  ⚡ Current Specifications:');
      techData.current_specs.forEach((spec, index) => {
        console.log(`    ${index + 1}. ${spec.parameter}: ${spec.value}${spec.unit}`);
      });
    }
    
    // Temperature specifications
    if (techData.temperature_specs && techData.temperature_specs.length > 0) {
      console.log('  🌡️ Temperature Specifications:');
      techData.temperature_specs.forEach((spec, index) => {
        console.log(`    ${index + 1}. ${spec.parameter}: ${spec.value}${spec.unit}`);
      });
    }
    
    // Package specifications
    if (techData.package_specs && techData.package_specs.length > 0) {
      console.log('  📦 Package Specifications:');
      techData.package_specs.forEach((spec, index) => {
        console.log(`    ${index + 1}. ${spec.package_type}: ${spec.pin_count || 'Unknown'} pins`);
      });
    }
  }

  /**
   * Display data quality assessment
   */
  static displayDataQuality(results: MergedResults): void {
    const quality = ValidationUtils.assessDataQuality(results.technical_data);
    const missingSections = ValidationUtils.identifyMissingSections(results.technical_data);
    const confidenceScore = ValidationUtils.calculateConfidenceScore(results.technical_data);
    
    console.log('');
    console.log('📈 Data Quality Assessment:');
    console.log(`  • Overall Quality: ${quality.toUpperCase()}`);
    console.log(`  • Confidence Score: ${confidenceScore}/100`);
    
    if (missingSections.length > 0) {
      console.log(`  • Missing Sections: ${missingSections.join(', ')}`);
    } else {
      console.log('  • All major sections present');
    }
    
    // Component-specific data analysis
    const componentData = results.technical_data.component_specific_data;
    if (componentData && Object.keys(componentData).length > 0) {
      console.log(`  • Component-specific data: ${Object.keys(componentData).length} categories`);
      Object.entries(componentData).forEach(([category, data]) => {
        if (data && typeof data === 'object') {
          const dataCount = Object.keys(data).length;
          console.log(`    - ${category}: ${dataCount} parameters`);
        }
      });
    }
  }

  /**
   * Display extraction method comparison
   */
  static displayMethodComparison(results: MergedResults): void {
    console.log('');
    console.log('🔍 Extraction Method Comparison:');
    
    Object.entries(results.method_results).forEach(([method, result]) => {
      const status = (result as any).error ? '❌ Failed' : '✅ Success';
      const textBlocks = (result as any).text_blocks?.length || 0;
      const tables = (result as any).tables?.length || 0;
      
      console.log(`  • ${method}: ${status}`);
      if (!(result as any).error) {
        console.log(`    - Text blocks: ${textBlocks}`);
        console.log(`    - Tables: ${tables}`);
      } else {
        console.log(`    - Error: ${(result as any).error}`);
      }
    });
  }

  /**
   * Generate comprehensive results report
   */
  static generateReport(results: MergedResults): string {
    let report = '';
    
    report += '=== DATASHEET EXTRACTION REPORT ===\n';
    report += `Generated: ${new Date().toLocaleString()}\n`;
    report += `PDF: ${results.pdf_path}\n\n`;
    
    // Component information
    report += 'COMPONENT INFORMATION:\n';
    report += `  Type: ${results.technical_data.component_category.primary} - ${results.technical_data.component_category.secondary}\n`;
    report += `  Confidence: ${Math.round(results.technical_data.component_category.confidence * 100)}%\n\n`;
    
    // Extraction summary
    report += 'EXTRACTION SUMMARY:\n';
    report += `  Text blocks: ${results.merged_content.text_blocks.length}\n`;
    report += `  Tables: ${results.merged_content.tables.length}\n`;
    report += `  Headers: ${results.merged_content.headers.length}\n`;
    report += `  Parameters: ${Object.keys(results.technical_data.parameters || {}).length}\n\n`;
    
    // Quality metrics
    const quality = ValidationUtils.assessDataQuality(results.technical_data);
    const confidenceScore = ValidationUtils.calculateConfidenceScore(results.technical_data);
    report += 'QUALITY METRICS:\n';
    report += `  Overall Quality: ${quality.toUpperCase()}\n`;
    report += `  Confidence Score: ${confidenceScore}/100\n`;
    report += `  Validation Score: ${results.validation.overall_score}/100\n\n`;
    
    // Validation details
    if (results.validation.warnings.length > 0) {
      report += 'WARNINGS:\n';
      results.validation.warnings.forEach(warning => report += `  • ${warning}\n`);
      report += '\n';
    }
    
    if (results.validation.recommendations.length > 0) {
      report += 'RECOMMENDATIONS:\n';
      results.validation.recommendations.forEach(rec => report += `  • ${rec}\n`);
      report += '\n';
    }
    
    return report;
  }

  /**
   * Save results with comprehensive metadata
   */
  static async saveResultsWithMetadata(
    results: MergedResults, 
    resultsDir: string, 
    pdfPath: string
  ): Promise<string> {
    // Add metadata before saving
    const enhancedResults = {
      ...results,
      metadata: {
        extraction_timestamp: results.extraction_timestamp,
        pdf_filename: require('path').basename(pdfPath),
        parser_version: '1.0.0',
        extraction_quality: ValidationUtils.assessDataQuality(results.technical_data),
        confidence_score: ValidationUtils.calculateConfidenceScore(results.technical_data),
        missing_sections: ValidationUtils.identifyMissingSections(results.technical_data),
        extraction_notes: ValidationUtils.generateExtractionNotes(results.method_results)
      }
    };
    
    return await FileUtils.saveResults(enhancedResults, resultsDir, pdfPath);
  }
}
