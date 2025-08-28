/**
 * Validation Engine for PDF Extraction Results
 * Provides comprehensive validation and scoring of extracted data quality
 */

import {
  MergedResults,
  UniversalTechnicalData,
  ComponentSpecificData,
  ValidationResult,
  ExtractionResult,
  PackageSpecification
} from '../types.js';

export class ValidationEngine {
  private readonly MIN_SCORE = 0;
  private readonly MAX_SCORE = 100;
  private readonly THRESHOLD_GOOD = 80;
  private readonly THRESHOLD_ACCEPTABLE = 60;

  /**
   * Main validation method for merged extraction results
   */
  public validateExtraction(results: MergedResults): ValidationResult {
    console.log('🔍 Starting comprehensive validation...');
    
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

    try {
      // Validate each section
      validation.section_scores.voltage_specs = this.validateVoltageSpecs(results);
      validation.section_scores.current_specs = this.validateCurrentSpecs(results);
      validation.section_scores.temperature_specs = this.validateTemperatureSpecs(results);
      validation.section_scores.package_specs = this.validatePackageSpecs(results);
      validation.section_scores.component_classification = this.validateComponentClassification(results);
      validation.section_scores.parameter_extraction = this.validateParameterExtraction(results);

      // Calculate overall score
      validation.overall_score = Math.round(
        Object.values(validation.section_scores).reduce((sum, score) => sum + score, 0) / 
        Object.keys(validation.section_scores).length
      );

      // Generate warnings and recommendations based on scores
      this.generateWarningsAndRecommendations(validation, results);

      console.log(`✅ Validation completed. Overall score: ${validation.overall_score}/100`);
      
    } catch (error) {
      console.error('❌ Validation error:', error);
      validation.errors.push(`Validation failed: ${error}`);
      validation.overall_score = 0;
    }

    return validation;
  }

  /**
   * Validate voltage specifications
   */
  private validateVoltageSpecs(results: MergedResults): number {
    const voltageSpecs = results.technical_data.voltage_specs || [];
    let score = 0;

    if (voltageSpecs.length === 0) {
      return 0;
    }

    // Check for essential voltage parameters
    const essentialParams = ['VCC', 'VDD', 'VSS', 'GND'];
    const foundParams = voltageSpecs.filter(spec => 
      essentialParams.some(param => 
        spec.parameter.toUpperCase().includes(param)
      )
    );

    score += (foundParams.length / essentialParams.length) * 40;

    // Check data completeness
    const completeSpecs = voltageSpecs.filter(spec => 
      spec.value && spec.unit && (spec.min || spec.max || spec.typical)
    );
    score += (completeSpecs.length / voltageSpecs.length) * 30;

    // Check for reasonable values
    const reasonableSpecs = voltageSpecs.filter(spec => {
      if (!spec.value || !spec.unit) return false;
      const value = parseFloat(spec.value.toString());
      return !isNaN(value) && value > 0 && value < 1000; // Reasonable voltage range
    });
    score += (reasonableSpecs.length / voltageSpecs.length) * 30;

    return Math.round(score);
  }

  /**
   * Validate current specifications
   */
  private validateCurrentSpecs(results: MergedResults): number {
    const currentSpecs = results.technical_data.current_specs || [];
    let score = 0;

    if (currentSpecs.length === 0) {
      return 0;
    }

    // Check for essential current parameters
    const essentialParams = ['ICC', 'ISB', 'IOL', 'IOH'];
    const foundParams = currentSpecs.filter(spec => 
      essentialParams.some(param => 
        spec.parameter.toUpperCase().includes(param)
      )
    );

    score += (foundParams.length / essentialParams.length) * 40;

    // Check data completeness
    const completeSpecs = currentSpecs.filter(spec => 
      spec.value && spec.unit && (spec.min || spec.max || spec.typical)
    );
    score += (completeSpecs.length / currentSpecs.length) * 30;

    // Check for reasonable values
    const reasonableSpecs = currentSpecs.filter(spec => {
      if (!spec.value || !spec.unit) return false;
      const value = parseFloat(spec.value.toString());
      return !isNaN(value) && value >= 0 && value < 1000; // Reasonable current range
    });
    score += (reasonableSpecs.length / currentSpecs.length) * 30;

    return Math.round(score);
  }

  /**
   * Validate temperature specifications
   */
  private validateTemperatureSpecs(results: MergedResults): number {
    const temperatureSpecs = results.technical_data.temperature_specs || [];
    let score = 0;

    if (temperatureSpecs.length === 0) {
      return 0;
    }

    // Check for essential temperature parameters
    const essentialParams = ['TA', 'TJ', 'TSTORAGE', 'TAMB'];
    const foundParams = temperatureSpecs.filter(spec => 
      essentialParams.some(param => 
        spec.parameter.toUpperCase().includes(param)
      )
    );

    score += (foundParams.length / essentialParams.length) * 40;

    // Check data completeness
    const completeSpecs = temperatureSpecs.filter(spec => 
      spec.value && spec.unit && (spec.min || spec.max)
    );
    score += (completeSpecs.length / temperatureSpecs.length) * 30;

    // Check for reasonable values (typically -55°C to +150°C for most components)
    const reasonableSpecs = temperatureSpecs.filter(spec => {
      if (!spec.value || !spec.unit) return false;
      const value = parseFloat(spec.value.toString());
      return !isNaN(value) && value >= -100 && value <= 200;
    });
    score += (reasonableSpecs.length / temperatureSpecs.length) * 30;

    return Math.round(score);
  }

  /**
   * Validate package specifications
   */
  private validatePackageSpecs(results: MergedResults): number {
    const packageSpecs = results.technical_data.package_specs || [];
    let score = 0;

    if (packageSpecs.length === 0) {
      return 0;
    }

    // Check for essential package parameters
    const essentialParams = ['package_type', 'pin_count', 'dimensions'];
    const foundParams = packageSpecs.filter(spec => 
      essentialParams.some(param => 
        spec[param as keyof PackageSpecification]
      )
    );

    score += (foundParams.length / essentialParams.length) * 40;

    // Check data completeness
    const completeSpecs = packageSpecs.filter(spec => 
      spec.package_type && (spec.pin_count || spec.dimensions)
    );
    score += (completeSpecs.length / packageSpecs.length) * 30;

    // Check for reasonable values
    const reasonableSpecs = packageSpecs.filter(spec => {
      if (!spec.package_type) return false;
      if (spec.pin_count) {
        const value = spec.pin_count;
        return value > 0 && value < 1000;
      }
      return true; // Other parameters are harder to validate
    });
    score += (reasonableSpecs.length / packageSpecs.length) * 30;

    return Math.round(score);
  }

  /**
   * Validate component classification
   */
  private validateComponentClassification(results: MergedResults): number {
    const classification = results.technical_data.component_category;
    let score = 0;

    if (!classification) {
      return 0;
    }

    // Check if primary category is identified
    if (classification.primary && classification.primary !== 'Unknown') {
      score += 40;
    }

    // Check if secondary category is identified
    if (classification.secondary && classification.secondary !== 'Unknown') {
      score += 30;
    }

    // Check confidence level
    if (classification.confidence > 0.7) {
      score += 30;
    } else if (classification.confidence > 0.5) {
      score += 20;
    } else if (classification.confidence > 0.3) {
      score += 10;
    }

    return Math.round(score);
  }

  /**
   * Validate parameter extraction
   */
  private validateParameterExtraction(results: MergedResults): number {
    const parameters = results.technical_data.parameters || {};
    let score = 0;

    const paramCount = Object.keys(parameters).length;
    if (paramCount === 0) {
      return 0;
    }

    // Score based on number of parameters extracted
    if (paramCount >= 20) {
      score += 40;
    } else if (paramCount >= 15) {
      score += 35;
    } else if (paramCount >= 10) {
      score += 30;
    } else if (paramCount >= 5) {
      score += 20;
    } else {
      score += 10;
    }

    // Check parameter quality (has value and unit)
    const qualityParams = Object.values(parameters).filter(param => 
      param.value && param.unit
    );
    score += (qualityParams.length / paramCount) * 30;

    // Check for source information
    const sourcedParams = Object.values(parameters).filter(param => 
      param.source && param.source !== 'fallback'
    );
    score += (sourcedParams.length / paramCount) * 30;

    return Math.round(score);
  }

  /**
   * Generate warnings and recommendations based on validation results
   */
  private generateWarningsAndRecommendations(validation: ValidationResult, results: MergedResults): void {
    // Overall score warnings
    if (validation.overall_score < 50) {
      validation.warnings.push('Extraction quality needs significant improvement');
      validation.recommendations.push('Review PDF parsing algorithms and extraction methods');
      validation.recommendations.push('Check if the PDF contains the expected technical data');
    } else if (validation.overall_score < 80) {
      validation.warnings.push('Extraction quality is acceptable but could be improved');
      validation.recommendations.push('Fine-tune extraction parameters for better results');
      validation.recommendations.push('Consider using multiple extraction methods');
    } else {
      validation.warnings.push('Extraction quality is good');
      validation.recommendations.push('Maintain current extraction settings');
    }

    // Section-specific recommendations
    if (validation.section_scores.voltage_specs < 60) {
      validation.recommendations.push('Improve voltage specifications extraction - check parameter mapping');
    }
    if (validation.section_scores.current_specs < 60) {
      validation.recommendations.push('Enhance current specifications extraction - verify current parameter detection');
    }
    if (validation.section_scores.temperature_specs < 60) {
      validation.recommendations.push('Strengthen temperature specifications parsing - review temperature parameter recognition');
    }
    if (validation.section_scores.package_specs < 60) {
      validation.recommendations.push('Improve package specifications extraction - check package information detection');
    }
    if (validation.section_scores.component_classification < 60) {
      validation.recommendations.push('Enhance component classification - improve category detection algorithms');
    }
    if (validation.section_scores.parameter_extraction < 60) {
      validation.recommendations.push('Optimize parameter extraction - review parameter detection patterns');
    }

    // Method-specific recommendations
    const methods = results.extraction_methods || [];
    if (methods.includes('pdfParse')) {
      validation.recommendations.push('pdfParse excels at: detailed text extraction, page structure preservation');
    }
    if (methods.includes('tesseract')) {
      validation.recommendations.push('Tesseract OCR excels at: image-based text extraction, handling scanned documents');
    }
    if (methods.includes('pdf2pic')) {
      validation.recommendations.push('pdf2pic excels at: image-based extraction, handling complex layouts');
    }

    // General recommendations
    validation.recommendations.push('Extraction quality is good - consider fine-tuning for specific component types');
    validation.recommendations.push('Use multiple extraction methods to ensure comprehensive data coverage');
    validation.recommendations.push('Cross-validate extracted data across methods to identify inconsistencies');
    validation.recommendations.push('Consider method-specific post-processing for specialized content types');
  }

  /**
   * Validate cross-method consistency
   */
  public validateCrossMethodConsistency(results: Record<string, ExtractionResult>): any {
    const methods = Object.keys(results);
    if (methods.length < 2) {
      return { consistency_level: 'single_method', recommendations: ['Use multiple extraction methods for better validation'] };
    }

    const consistency: any = {
      consistency_level: 'unknown',
      method_comparison: {},
      recommendations: []
    };

    // Compare text extraction results
    const textLengths: number[] = [];
    methods.forEach(method => {
      const textBlocks = results[method].text_blocks || [];
      const totalLength = textBlocks.reduce((sum, block) => sum + (block.text?.length || 0), 0);
      textLengths.push(totalLength);
      consistency.method_comparison[method] = { text_length: totalLength, text_blocks: textBlocks.length };
    });

    // Analyze consistency
    const avgLength = textLengths.reduce((sum, len) => sum + len, 0) / textLengths.length;
    const variance = textLengths.reduce((sum, len) => sum + Math.pow(len - avgLength, 2), 0) / textLengths.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = stdDev / avgLength;

    if (coefficientOfVariation < 0.1) {
      consistency.consistency_level = 'high';
      consistency.recommendations.push('Methods show high consistency - extraction is reliable');
    } else if (coefficientOfVariation < 0.3) {
      consistency.consistency_level = 'medium';
      consistency.recommendations.push('Methods show moderate consistency - consider cross-validation');
    } else {
      consistency.consistency_level = 'low';
      consistency.recommendations.push('Methods show low consistency - investigate extraction differences');
    }

    // Find best method based on text length (usually more text = better extraction)
    const bestMethodIndex = textLengths.indexOf(Math.max(...textLengths));
    consistency.best_method = methods[bestMethodIndex];
    consistency.recommendations.push(`Method '${methods[bestMethodIndex]}' extracted the most text`);

    return consistency;
  }
}
