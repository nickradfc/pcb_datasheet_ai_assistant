/**
 * LLM Enhancer - Enhances extraction results using OpenAI
 */

import OpenAI from 'openai';
import {
  MergedResults
} from '../types';
import { promptManager, ComponentPrompt } from '../prompts';

export class LLMEnhancer {
  private openai?: OpenAI;

  constructor(openai?: OpenAI) {
    this.openai = openai;
  }

  /**
   * Enhance extraction results using LLM
   */
  public async enhance(results: MergedResults): Promise<any> {
    if (!this.openai) {
      console.warn('OpenAI not configured, skipping LLM enhancement');
      return results;
    }

    try {
      console.log("🤖 Starting LLM enhancement...");
      
      // Create a focused summary for LLM processing
      const focusedData = this.createFocusedSummary(results);
      
      // Get component-specific prompt
      const componentPrompt = promptManager.getPrompt(
        results.technical_data.component_category.secondary,
        results.technical_data.component_category.primary
      );
      
      // Prepare prompt for LLM enhancement using component-specific template
      const prompt = componentPrompt.extraction_prompt
        .replace('{component_type}', `${results.technical_data.component_category.primary} - ${results.technical_data.component_category.secondary}`)
        .replace('{extraction_methods}', results.extraction_methods.join(', '))
        .replace('{raw_text_data}', JSON.stringify(focusedData, null, 2));

      const response = await this.openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: componentPrompt.system_prompt
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 4000
      });

      // Parse and integrate LLM enhancement
      const content = response.choices[0].message.content;
      
      if (!content) {
        throw new Error('LLM response content is null or undefined');
      }
      const enhancedData = this.integrateLLMEnhancement(results, content);
      
      console.log("✅ LLM enhancement completed successfully");
      return enhancedData;

    } catch (error: any) {
      console.error("❌ LLM enhancement failed:", error.message);
      
      // Return original results with error info
      const enhancedData = { ...results };
      (enhancedData as any).llm_enhancement = {
        timestamp: new Date().toISOString(),
        model: "gpt-4o-mini",
        enhanced_structure: null,
        parse_error: error.message,
        error: error.message
      };
      
      return enhancedData;
    }
  }

  /**
   * Create a focused summary for LLM processing
   */
  private createFocusedSummary(results: MergedResults): any {
    const summary: any = {
      component_info: {
        category: results.technical_data.component_category,
        type: results.technical_data.component_type
      },
      extracted_specifications: {
        voltage: results.technical_data.voltage_specs?.length || 0,
        current: results.technical_data.current_specs?.length || 0,
        temperature: results.technical_data.temperature_specs?.length || 0,
        package: results.technical_data.package_specs?.length || 0
      },
      extraction_methods: results.extraction_methods,
      data_quality: {
        overall_score: results.validation.overall_score
      },
      key_parameters: this.extractKeyParameters(results),
      // Include raw text data for detailed extraction
      raw_text_samples: this.extractRawTextSamples(results)
    };

    return summary;
  }

  /**
   * Extract raw text samples for detailed LLM analysis
   */
  private extractRawTextSamples(results: MergedResults): any {
    const samples: any = {};
    
    // Get text blocks that might contain DC characteristics
    if (results.merged_content.text_blocks && results.merged_content.text_blocks.length > 0) {
      // Look for text blocks containing DC characteristics keywords
      const dcCharacteristicBlocks = results.merged_content.text_blocks.filter(block => 
        block.text && (
          block.text.includes('DC Characteristics') ||
          block.text.includes('Supply Current') ||
          block.text.includes('ICC1') ||
          block.text.includes('ICC2') ||
          block.text.includes('ISB') ||
          block.text.includes('VCC = 1.8V') ||
          block.text.includes('VCC = 3.6V')
        )
      );
      
      samples.dc_characteristics = dcCharacteristicBlocks.slice(0, 5).map(block => ({
        text: block.text,
        source_method: block.source_method
      }));
      
      // Also include general text samples for context
      samples.general_samples = results.merged_content.text_blocks
        .slice(0, 3)
        .map(block => ({
          text: block.text?.substring(0, 300) + (block.text && block.text.length > 300 ? '...' : ''),
          source_method: block.source_method
        }));
    }
    
    return samples;
  }

  /**
   * Extract key parameters for LLM analysis
   */
  private extractKeyParameters(results: MergedResults): any {
    const keyParams: any = {};
    
    // Extract voltage specs
    if (results.technical_data.voltage_specs && results.technical_data.voltage_specs.length > 0) {
      keyParams.voltage = results.technical_data.voltage_specs.slice(0, 3).map(spec => ({
        parameter: spec.parameter,
        value: spec.value,
        unit: spec.unit
      }));
    }
    
    // Extract current specs
    if (results.technical_data.current_specs && results.technical_data.current_specs.length > 0) {
      keyParams.current = results.technical_data.current_specs.slice(0, 3).map(spec => ({
        parameter: spec.parameter,
        value: spec.value,
        unit: spec.unit
      }));
    }
    
    // Extract temperature specs
    if (results.technical_data.temperature_specs && results.technical_data.temperature_specs.length > 0) {
      keyParams.temperature = results.technical_data.temperature_specs.slice(0, 3).map(spec => ({
        parameter: spec.parameter,
        value: spec.value,
        unit: spec.unit
      }));
    }
    
    return keyParams;
  }

  /**
   * Extract sample data for LLM analysis
   */
  private extractSampleData(results: MergedResults): any {
    const sampleData: any = {};
    
    // Sample text blocks
    if (results.merged_content.text_blocks && results.merged_content.text_blocks.length > 0) {
      sampleData.text_samples = results.merged_content.text_blocks
        .slice(0, 3)
        .map(block => ({
          text: block.text?.substring(0, 200) + (block.text && block.text.length > 200 ? '...' : ''),
          source_method: block.source_method
        }));
    }
    
    // Sample tables
    if (results.merged_content.tables && results.merged_content.tables.length > 0) {
      sampleData.table_samples = results.merged_content.tables
        .slice(0, 2)
        .map(table => ({
          type: table.table_type,
          headers: table.headers,
          row_count: table.data.length,
          sample_rows: table.data.slice(0, 2)
        }));
    }
    
    return sampleData;
  }

  /**
   * Integrate LLM enhancement into results
   */
  private integrateLLMEnhancement(results: MergedResults, llmResponse: string): any {
    try {
      // Clean up LLM response - handle markdown code blocks and other formatting
      let cleanResponse = llmResponse.trim();
      
      // Remove markdown code blocks if present
      if (cleanResponse.startsWith('```json')) {
        cleanResponse = cleanResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanResponse.startsWith('```')) {
        cleanResponse = cleanResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      // Remove any leading/trailing whitespace and newlines
      cleanResponse = cleanResponse.trim();
      
      // Try to parse the cleaned response
      let enhancement;
      try {
        enhancement = JSON.parse(cleanResponse);
      } catch (jsonError) {
        // If JSON parsing fails, try to extract JSON from the response
        console.warn("Initial JSON parsing failed, attempting to extract JSON content...");
        
        // Look for JSON-like content between curly braces
        const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            enhancement = JSON.parse(jsonMatch[0]);
          } catch (extractError: any) {
            throw new Error(`Failed to extract JSON from response: ${extractError.message}`);
          }
        } else {
          throw new Error("No valid JSON content found in LLM response");
        }
      }
      
      // Create enhanced results - CRITICAL: Preserve original structure completely
      const enhancedResults = { ...results };
      
      // Ensure technical_data is preserved and enhanced, not overwritten
      // Don't overwrite if it already exists
      
      // Add LLM enhancement metadata
      (enhancedResults as any).llm_enhancement = {
        timestamp: new Date().toISOString(),
        model: "gpt-4o-mini",
        enhanced_structure: enhancement,
        parse_error: null,
        error: null,
        original_response_length: llmResponse.length,
        cleaned_response_length: cleanResponse.length
      };
      
      // Integrate enhanced technical data while preserving original structure
      if (enhancement.enhanced_specifications) {
        enhancedResults.technical_data = {
          ...enhancedResults.technical_data, // Preserve original data
          ...enhancement.enhanced_specifications // Add enhancements
        };
      }
      
      // Add data quality assessment
      if (enhancement.data_quality_assessment) {
        (enhancedResults as any).llm_data_quality = enhancement.data_quality_assessment;
      }
      
      // Add missing information recommendations
      if (enhancement.missing_information) {
        (enhancedResults as any).llm_missing_info = enhancement.missing_information;
      }
      
      // Add cross-method validation results
      if (enhancement.cross_method_validation) {
        (enhancedResults as any).llm_cross_validation = enhancement.cross_method_validation;
      }
      
      // Add component-specific insights
      if (enhancement.component_insights) {
        (enhancedResults as any).llm_component_insights = enhancement.component_insights;
      }
      
      // Ensure original extracted data is preserved
      if (enhancement.enhanced_structure) {
        // Add LLM insights as additional metadata, don't replace original data
        (enhancedResults as any).llm_enhanced_insights = enhancement.enhanced_structure;
      }
      
      // CRITICAL: Ensure component-specific data is preserved
      if (enhancedResults.technical_data && enhancedResults.technical_data.component_specific_data) {
        // Log what we're preserving
        console.log("🔒 Preserving component-specific data:", 
          Object.keys(enhancedResults.technical_data.component_specific_data));
      }
      
      // Add basic metadata
      enhancedResults.extraction_timestamp = new Date().toISOString();
      enhancedResults.pdf_path = results.pdf_path;
      
      // Store enhancement info in the results
      (enhancedResults as any).enhancement_info = {
        timestamp: new Date().toISOString(),
        model: this.openai ? 'gpt-4o-mini' : 'unknown',
        enhancement_type: 'llm_enhancement',
        original_extraction_methods: results.extraction_methods || [],
        enhancement_notes: [
          'Enhanced with LLM analysis',
          'Improved data structure and organization',
          'Enhanced component-specific data extraction'
        ]
      };
      
      return enhancedResults;
      
    } catch (parseError) {
      console.error("Failed to parse LLM response:", parseError);
      
      // Return results with error info
      const enhancedResults = { ...results };
      (enhancedResults as any).llm_enhancement = {
        timestamp: new Date().toISOString(),
        model: "gpt-4o-mini",
        enhanced_structure: null,
        parse_error: `Failed to parse LLM response: ${parseError}`,
        error: "LLM response parsing failed",
        original_response_length: llmResponse.length,
        failed_response_preview: llmResponse.substring(0, 200) + (llmResponse.length > 200 ? '...' : '')
      };
      
      return enhancedResults;
    }
  }
}
