/**
 * Validation utility functions for the datasheet parser
 */

import { UniversalTechnicalData } from '../models/types';

export class ValidationUtils {
  /**
   * Assess overall data quality based on extracted content
   */
  static assessDataQuality(technicalData: UniversalTechnicalData): string {
    const paramCount = Object.keys(technicalData.parameters || {}).length;
    const voltageCount = technicalData.voltage_specs?.length || 0;
    const currentCount = technicalData.current_specs?.length || 0;
    const tempCount = technicalData.temperature_specs?.length || 0;
    const packageCount = technicalData.package_specs?.length || 0;
    
    const totalSpecs = voltageCount + currentCount + tempCount + packageCount;
    
    if (totalSpecs === 0 && paramCount === 0) return 'poor';
    if (totalSpecs < 3 || paramCount < 5) return 'fair';
    if (totalSpecs < 6 || paramCount < 10) return 'good';
    return 'excellent';
  }

  /**
   * Identify missing sections based on component type
   */
  static identifyMissingSections(technicalData: UniversalTechnicalData): string[] {
    const missing: string[] = [];
    
    if (!technicalData.voltage_specs || technicalData.voltage_specs.length === 0) {
      missing.push('voltage_specifications');
    }
    if (!technicalData.current_specs || technicalData.current_specs.length === 0) {
      missing.push('current_specifications');
    }
    if (!technicalData.temperature_specs || technicalData.temperature_specs.length === 0) {
      missing.push('temperature_specifications');
    }
    if (!technicalData.package_specs || technicalData.package_specs.length === 0) {
      missing.push('package_specifications');
    }
    
    if (!technicalData.parameters || Object.keys(technicalData.parameters).length === 0) {
      missing.push('general_parameters');
    }
    
    return missing;
  }

  /**
   * Generate extraction notes based on method results
   */
  static generateExtractionNotes(extractionResults: Record<string, any>): string[] {
    const notes: string[] = [];
    
    Object.entries(extractionResults).forEach(([method, result]) => {
      if ((result as any).error) {
        notes.push(`${method} extraction failed: ${(result as any).error}`);
      }
      if ((result as any).tables && (result as any).tables.length > 0) {
        notes.push(`${method} extracted ${(result as any).tables.length} tables`);
      }
      if ((result as any).text_blocks && (result as any).text_blocks.length > 0) {
        notes.push(`${method} extracted ${(result as any).text_blocks.length} text blocks`);
      }
    });
    
    return notes;
  }

  /**
   * Calculate confidence score based on extraction quality
   */
  static calculateConfidenceScore(technicalData: UniversalTechnicalData): number {
    let score = 0;
    let maxScore = 0;
    
    // Component category confidence
    if (technicalData.component_category?.confidence) {
      score += technicalData.component_category.confidence * 20;
      maxScore += 20;
    }
    
    // Parameter count score
    const paramCount = Object.keys(technicalData.parameters || {}).length;
    const paramScore = Math.min(paramCount * 2, 20);
    score += paramScore;
    maxScore += 20;
    
    // Specification completeness score
    const specs = [
      technicalData.voltage_specs?.length || 0,
      technicalData.current_specs?.length || 0,
      technicalData.temperature_specs?.length || 0,
      technicalData.package_specs?.length || 0
    ];
    const specScore = Math.min(specs.reduce((a, b) => a + b, 0) * 1.5, 30);
    score += specScore;
    maxScore += 30;
    
    // Component-specific data score
    if (technicalData.component_specific_data && Object.keys(technicalData.component_specific_data).length > 0) {
      score += 10;
    }
    maxScore += 10;
    
    return maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  }

  /**
   * Validate data consistency across different extraction methods
   */
  static validateDataConsistency(extractionResults: Record<string, any>): {
    consistency_level: string;
    inconsistencies: string[];
    recommendations: string[];
  } {
    const inconsistencies: string[] = [];
    const recommendations: string[] = [];
    
    // Check for method failures
    const failedMethods = Object.entries(extractionResults)
      .filter(([_, result]) => (result as any).error)
      .map(([method, _]) => method);
    
    if (failedMethods.length > 0) {
      inconsistencies.push(`Failed extraction methods: ${failedMethods.join(', ')}`);
      recommendations.push('Consider using alternative extraction methods');
    }
    
    // Check text block consistency
    const textBlockCounts = Object.entries(extractionResults)
      .map(([method, result]) => ({
        method,
        count: (result as any).text_blocks?.length || 0
      }))
      .filter(item => item.count > 0);
    
    if (textBlockCounts.length > 1) {
      const counts = textBlockCounts.map(item => item.count);
      const avgCount = counts.reduce((a, b) => a + b, 0) / counts.length;
      const variance = counts.reduce((acc, count) => acc + Math.pow(count - avgCount, 2), 0) / counts.length;
      
      if (variance > avgCount * 0.5) {
        inconsistencies.push('High variance in text block extraction across methods');
        recommendations.push('Review extraction method parameters for consistency');
      }
    }
    
    // Determine consistency level
    let consistencyLevel = 'high';
    if (inconsistencies.length > 2) {
      consistencyLevel = 'low';
    } else if (inconsistencies.length > 0) {
      consistencyLevel = 'medium';
    }
    
    return {
      consistency_level: consistencyLevel,
      inconsistencies,
      recommendations
    };
  }
}
