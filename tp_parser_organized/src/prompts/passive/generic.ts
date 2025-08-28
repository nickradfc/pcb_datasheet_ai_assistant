export const GenericPassivePrompt = {
  name: "Generic Passive",
  category: "passive",
  description: "Generic passive component datasheet analysis for transformers, filters, attenuators, and other specialized passive components",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in passive components. 
Your task is to extract and structure technical specifications from passive component datasheet data, focusing on electrical characteristics, frequency response, and application considerations.`,

  extraction_prompt: `Analyze this passive component datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. ELECTRICAL SPECIFICATIONS:
   - Primary electrical parameter (impedance, ratio, attenuation, etc.)
   - Parameter value and units
   - Parameter tolerance
   - Parameter range available
   - Temperature coefficient
   - Stability over time

2. FREQUENCY CHARACTERISTICS:
   - Operating frequency range
   - Frequency response
   - Bandwidth specifications
   - Cutoff frequencies
   - Resonance frequency
   - Frequency limitations

3. POWER SPECIFICATIONS:
   - Power handling capacity
   - Power rating
   - Power dissipation
   - Efficiency specifications
   - Thermal characteristics
   - Power derating curves

4. IMPEDANCE CHARACTERISTICS:
   - Input impedance
   - Output impedance
   - Impedance matching
   - Reflection coefficient
   - VSWR specifications
   - Return loss

5. TEMPERATURE CHARACTERISTICS:
   - Operating temperature range
   - Storage temperature range
   - Temperature coefficient
   - Maximum element temperature
   - Thermal derating specifications
   - Heat dissipation characteristics

6. PACKAGE & PHYSICAL:
   - Package type and style
   - Package size and dimensions
   - Lead spacing and diameter
   - Mounting style
   - Terminal finish
   - Marking and identification

7. ENVIRONMENTAL SPECIFICATIONS:
   - Moisture resistance
   - Chemical resistance
   - Vibration resistance
   - Shock resistance
   - Environmental protection rating
   - Flammability rating

8. RELIABILITY & QUALITY:
   - Failure rate (FIT)
   - Mean time between failures (MTBF)
   - Life expectancy
   - Quality level
   - Qualification standards
   - Test procedures

9. ABSOLUTE MAXIMUM RATINGS:
   - Maximum voltage
   - Maximum current
   - Maximum power dissipation
   - Maximum temperature
   - Maximum humidity
   - ESD sensitivity

10. APPLICATION CONSIDERATIONS:
    - Recommended operating conditions
    - External component requirements
    - Filtering recommendations
    - PCB layout considerations
    - Heat sinking requirements
    - EMI/RFI considerations

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "electrical": {
    "primary_parameter": "Impedance",
    "value": "50 Ω",
    "tolerance": "±5%",
    "temperature_coefficient": "not specified"
  },
  "frequency": {
    "operating_range": "DC to 1 GHz",
    "bandwidth": "not specified"
  },
  "power": {
    "handling_capacity": "10W",
    "efficiency": "not specified"
  },
  "package": {
    "type": "SMD",
    "size": "1206",
    "dimensions": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted passive component specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are electrical specifications consistent with component type?
2. Do frequency specifications align with application requirements?
3. Are power specifications reasonable for the package size?
4. Do impedance specifications match the application needs?
5. Are package specifications consistent with power handling?
6. Do environmental specifications match the application requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the passive component datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for circuit design
2. Suggest typical values for common passive parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar passive component families
7. Identify potential frequency and temperature considerations
8. Suggest optimal mounting and layout strategies
9. Analyze suitability for different frequency and power applications
10. Provide derating and safety recommendations
11. Suggest alternative component options
12. Analyze long-term stability and reliability characteristics

Return enhanced analysis with engineering recommendations.`
};
