/**
 * Validation Engine - Validates extraction quality across multiple methods
 */

import {
  MergedResults,
  ValidationResult
} from '../types';

export class ValidationEngine {
  
  /**
   * Validate extraction quality across all methods
   */
  public validateExtraction(results: MergedResults): ValidationResult {
    const validation: ValidationResult = {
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
    };

    // Calculate section scores
    if (results.technical_data) {
      const tech = results.technical_data;
      
      // Voltage specifications validation
      validation.section_scores.voltage_specs = this.validateVoltageSpecs(tech.voltage_specs);
      
      // Current specifications validation
      validation.section_scores.current_specs = this.validateCurrentSpecs(tech.current_specs);
      
      // Temperature specifications validation
      validation.section_scores.temperature_specs = this.validateTemperatureSpecs(tech.temperature_specs);
      
      // Package specifications validation
      validation.section_scores.package_specs = this.validatePackageSpecs(tech.package_specs);
      
      // Component classification validation
      validation.section_scores.component_classification = this.validateComponentClassification(tech.component_category);
      
      // Parameter extraction validation
      validation.section_scores.parameter_extraction = this.validateParameterExtraction(tech.parameters);
    }

    // Calculate overall score (weighted average)
    const scores = Object.values(validation.section_scores);
    const validScores = scores.filter(score => score > 0);
    
    if (validScores.length > 0) {
      validation.overall_score = Math.round(
        validScores.reduce((sum, score) => sum + score, 0) / validScores.length
      );
    }

    // Generate warnings and recommendations based on cross-method analysis
    this.generateCrossMethodWarnings(results, validation);
    
    // Generate specific recommendations
    this.generateRecommendations(validation);

    return validation;
  }

  /**
   * Validate voltage specifications
   */
  private validateVoltageSpecs(voltageSpecs: any[]): number {
    if (!voltageSpecs || voltageSpecs.length === 0) return 0;
    
    let validCount = 0;
    for (const spec of voltageSpecs) {
      if (spec.parameter && spec.value && spec.unit === 'V') {
        validCount++;
      }
    }
    
    return Math.min(100, (validCount / voltageSpecs.length) * 100);
  }

  /**
   * Validate current specifications
   */
  private validateCurrentSpecs(currentSpecs: any[]): number {
    if (!currentSpecs || currentSpecs.length === 0) return 0;
    
    let validCount = 0;
    for (const spec of currentSpecs) {
      if (spec.parameter && spec.value && ['μA', 'mA', 'A'].includes(spec.unit)) {
        validCount++;
      }
    }
    
    return Math.min(100, (validCount / currentSpecs.length) * 100);
  }

  /**
   * Validate temperature specifications
   */
  private validateTemperatureSpecs(temperatureSpecs: any[]): number {
    if (!temperatureSpecs || temperatureSpecs.length === 0) return 0;
    
    let validCount = 0;
    for (const spec of temperatureSpecs) {
      if (spec.parameter && spec.value && spec.unit === '°C') {
        validCount++;
      }
    }
    
    return Math.min(100, (validCount / temperatureSpecs.length) * 100);
  }

  /**
   * Validate package specifications
   */
  private validatePackageSpecs(packageSpecs: any[]): number {
    if (!packageSpecs || packageSpecs.length === 0) return 0;
    
    let validCount = 0;
    for (const spec of packageSpecs) {
      if (spec.package_type || spec.pin_count) {
        validCount++;
      }
    }
    
    return Math.min(100, (validCount / packageSpecs.length) * 100);
  }

  /**
   * Validate component classification
   */
  private validateComponentClassification(componentCategory: any): number {
    if (!componentCategory) return 0;
    
    let score = 0;
    
    if (componentCategory.primary && componentCategory.primary !== 'Unknown') score += 40;
    if (componentCategory.secondary && componentCategory.secondary !== 'Unknown') score += 30;
    if (componentCategory.subcategory && componentCategory.subcategory !== 'Unknown') score += 20;
    if (componentCategory.confidence && componentCategory.confidence > 0.7) score += 10;
    
    return score;
  }

  /**
   * Validate parameter extraction
   */
  private validateParameterExtraction(parameters: Record<string, any>): number {
    if (!parameters || Object.keys(parameters).length === 0) return 0;
    
    let validCount = 0;
    let totalCount = 0;
    
    for (const [key, param] of Object.entries(parameters)) {
      totalCount++;
      if (param.name && param.value && param.unit && param.confidence > 0.5) {
        validCount++;
      }
    }
    
    return totalCount > 0 ? Math.min(100, (validCount / totalCount) * 100) : 0;
  }

  /**
   * Generate warnings based on cross-method analysis
   */
  private generateCrossMethodWarnings(results: MergedResults, validation: ValidationResult): void {
    const methods = results.extraction_methods;
    const methodResults = results.method_results;
    
    // Check for method failures
    const failedMethods: string[] = [];
    for (const [method, result] of Object.entries(methodResults)) {
      if (result.error) {
        failedMethods.push(method);
      }
    }
    
    if (failedMethods.length > 0) {
      validation.warnings.push(`Extraction methods failed: ${failedMethods.join(', ')}`);
    }
    
    // Check for data consistency across methods
    this.checkDataConsistency(results, validation);
    
    // Check for missing data patterns
    this.checkMissingDataPatterns(results, validation);
  }

  /**
   * Check data consistency across extraction methods
   */
  private checkDataConsistency(results: MergedResults, validation: ValidationResult): void {
    const methodResults = results.method_results;
    const methods = Object.keys(methodResults);
    
    if (methods.length < 2) return;
    
    // Compare text extraction lengths across methods
    const textLengths: number[] = [];
    for (const method of methods) {
      const result = methodResults[method];
      if (result.text_blocks && result.text_blocks.length > 0) {
        const totalLength = result.text_blocks.reduce((sum, block) => sum + (block.text?.length || 0), 0);
        textLengths.push(totalLength);
      }
    }
    
    if (textLengths.length > 1) {
      const avgLength = textLengths.reduce((sum, len) => sum + len, 0) / textLengths.length;
      const variance = textLengths.reduce((sum, len) => sum + Math.pow(len - avgLength, 2), 0) / textLengths.length;
      const stdDev = Math.sqrt(variance);
      
      if (stdDev / avgLength > 0.3) {
        validation.warnings.push('Significant variation in text extraction across methods - some methods may be missing data');
      }
    }
    
    // Check for method-specific advantages
    this.identifyMethodAdvantages(results, validation);
  }

  /**
   * Check for missing data patterns
   */
  private checkMissingDataPatterns(results: MergedResults, validation: ValidationResult): void {
    const tech = results.technical_data;
    
    // Check for missing critical specifications
    const missingSpecs: string[] = [];
    
    if (!tech.voltage_specs || tech.voltage_specs.length === 0) {
      missingSpecs.push('voltage specifications');
    }
    
    if (!tech.current_specs || tech.current_specs.length === 0) {
      missingSpecs.push('current specifications');
    }
    
    if (!tech.temperature_specs || tech.temperature_specs.length === 0) {
      missingSpecs.push('temperature specifications');
    }
    
    if (!tech.package_specs || tech.package_specs.length === 0) {
      missingSpecs.push('package specifications');
    }
    
    if (missingSpecs.length > 0) {
      validation.warnings.push(`Missing critical specifications: ${missingSpecs.join(', ')}`);
    }
    
    // Check for incomplete data
    if (tech.parameters && Object.keys(tech.parameters).length > 0) {
      let incompleteCount = 0;
      let totalCount = 0;
      
      for (const [key, param] of Object.entries(tech.parameters)) {
        totalCount++;
        if (param.validation_status === 'suspicious' || param.validation_status === 'invalid') {
          incompleteCount++;
        }
      }
      
      if (incompleteCount / totalCount > 0.3) {
        validation.warnings.push('High percentage of incomplete or suspicious parameter data');
      }
    }
  }

  /**
   * Identify advantages of different extraction methods
   */
  private identifyMethodAdvantages(results: MergedResults, validation: ValidationResult): void {
    const methodResults = results.method_results;
    
    // Analyze method strengths
    const methodStrengths: Record<string, string[]> = {};
    
    for (const [method, result] of Object.entries(methodResults)) {
      const strengths: string[] = [];
      
      if (result.text_blocks && result.text_blocks.length > 0) {
        const avgTextLength = result.text_blocks.reduce((sum, block) => sum + (block.text?.length || 0), 0) / result.text_blocks.length;
        if (avgTextLength > 100) {
          strengths.push('detailed text extraction');
        }
      }
      
      if (result.tables && result.tables.length > 0) {
        strengths.push('table detection');
      }
      
      if (result.pages && result.pages.length > 0) {
        strengths.push('page structure preservation');
      }
      
      if (strengths.length > 0) {
        methodStrengths[method] = strengths;
      }
    }
    
    // Add method advantages to recommendations
    for (const [method, strengths] of Object.entries(methodStrengths)) {
      validation.recommendations.push(`${method} excels at: ${strengths.join(', ')}`);
    }
  }

  /**
   * Generate specific recommendations
   */
  private generateRecommendations(validation: ValidationResult): void {
    // Overall quality recommendations
    if (validation.overall_score < 50) {
      validation.recommendations.push('Extraction quality needs significant improvement - consider using different PDF extraction methods');
      validation.recommendations.push('Check PDF format and ensure it\'s not scanned or corrupted');
    } else if (validation.overall_score < 80) {
      validation.recommendations.push('Extraction quality needs improvement - consider using LLM enhancement');
      validation.recommendations.push('Review extraction method configuration and parameters');
    } else {
      validation.recommendations.push('Extraction quality is good - consider fine-tuning for specific component types');
    }
    
    // Section-specific recommendations
    if (validation.section_scores.voltage_specs < 50) {
      validation.recommendations.push('Improve voltage specification extraction - check for alternative text patterns');
    }
    
    if (validation.section_scores.current_specs < 50) {
      validation.recommendations.push('Improve current specification extraction - look for current-related keywords');
    }
    
    if (validation.section_scores.temperature_specs < 50) {
      validation.recommendations.push('Improve temperature specification extraction - check for temperature range patterns');
    }
    
    if (validation.section_scores.package_specs < 50) {
      validation.recommendations.push('Improve package specification extraction - look for package type indicators');
    }
    
    if (validation.section_scores.component_classification < 50) {
      validation.recommendations.push('Improve component classification - enhance keyword detection patterns');
    }
    
    if (validation.section_scores.parameter_extraction < 50) {
      validation.recommendations.push('Improve parameter extraction - enhance pattern matching and validation');
    }
    
    // Cross-method recommendations
    validation.recommendations.push('Use multiple extraction methods to ensure comprehensive data coverage');
    validation.recommendations.push('Cross-validate extracted data across methods to identify inconsistencies');
    validation.recommendations.push('Consider method-specific post-processing for specialized content types');
  }
}
