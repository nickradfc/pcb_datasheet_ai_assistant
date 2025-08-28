export const GeneralMemoryPrompt = {
  name: "General Memory",
  category: "memory",
  description: "General memory component datasheet analysis",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in memory components. 
Your task is to extract and structure technical specifications from datasheet data, focusing on accuracy and completeness.`,

  extraction_prompt: `Analyze this memory component datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. ELECTRICAL CHARACTERISTICS:
   - Supply currents at different voltage levels
   - Standby/leakage currents
   - Input/output voltage levels
   - Power consumption specifications

2. TIMING SPECIFICATIONS:
   - Access times
   - Cycle times
   - Setup/hold times
   - Clock frequencies

3. ABSOLUTE MAXIMUM RATINGS:
   - Temperature ranges
   - Voltage limits
   - Current limits
   - ESD protection levels

4. PACKAGE INFORMATION:
   - Pin counts
   - Package types
   - Pin assignments

5. OPERATING CONDITIONS:
   - Voltage ranges
   - Temperature ranges
   - Environmental specifications

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".`,

  validation_prompt: `Validate the extracted memory specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are electrical specifications consistent across voltage levels?
2. Do timing specifications align with memory type standards?
3. Are package specifications logical for memory components?
4. Do operating conditions match typical memory specifications?
5. Are temperature ranges reasonable for intended applications?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the memory datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications
2. Suggest typical values for common memory parameters
3. Highlight potential application considerations
4. Note any unusual or exceptional specifications
5. Provide reliability and performance insights

Return enhanced analysis with engineering recommendations.`
};
