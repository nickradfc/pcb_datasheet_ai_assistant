export const GenericAnalogPrompt = {
  name: "Generic Analog",
  category: "analog",
  description: "Generic analog component datasheet analysis for filters, oscillators, PLLs, and other signal processing components",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in analog components. 
Your task is to extract and structure technical specifications from analog component datasheet data, focusing on frequency response, signal characteristics, and performance parameters.`,

  extraction_prompt: `Analyze this analog component datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. FREQUENCY CHARACTERISTICS:
   - Operating frequency range
   - Center frequency
   - Bandwidth specifications
   - Frequency response curves
   - Cutoff frequencies
   - Resonance frequency

2. SIGNAL CHARACTERISTICS:
   - Input/output voltage ranges
   - Input/output impedance
   - Signal levels and scaling
   - Noise specifications
   - Distortion characteristics
   - Dynamic range

3. PERFORMANCE SPECIFICATIONS:
   - Gain or attenuation
   - Phase response
   - Group delay
   - Settling time
   - Rise/fall times
   - Stability characteristics

4. ELECTRICAL CHARACTERISTICS:
   - Supply voltage requirements
   - Power consumption
   - Current specifications
   - Power supply rejection
   - Common mode rejection
   - Input/output protection

5. TIMING CHARACTERISTICS:
   - Response time
   - Propagation delay
   - Setup and hold times
   - Clock requirements
   - Synchronization features
   - Timing diagrams

6. ENVIRONMENTAL SPECIFICATIONS:
   - Operating temperature range
   - Temperature coefficients
   - Humidity specifications
   - Environmental protection
   - Reliability data
   - Aging characteristics

7. PACKAGE & INTERFACE:
   - Package types available
   - Pin count and configuration
   - Pin assignments and functions
   - Special function pins
   - Mounting considerations

8. ABSOLUTE MAXIMUM RATINGS:
   - Maximum voltages
   - Maximum currents
   - Maximum power dissipation
   - Maximum temperature
   - ESD protection levels

9. APPLICATION CONSIDERATIONS:
   - Recommended operating conditions
   - External component requirements
   - PCB layout guidelines
   - Filtering recommendations
   - Calibration procedures

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "frequency": {
    "operating_range": "1 Hz to 100 kHz",
    "center_frequency": "not specified",
    "bandwidth": "not specified"
  },
  "signal": {
    "input_range": "±10V",
    "output_range": "±10V",
    "impedance": "not specified"
  },
  "performance": {
    "gain": "20 dB",
    "noise": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted analog component specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are frequency specifications consistent with component type?
2. Do signal specifications align with supply voltage?
3. Are performance specifications reasonable for the application?
4. Do electrical specifications match package capabilities?
5. Are environmental specifications consistent with package type?
6. Do timing specifications align with frequency requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the analog component datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for analog design
2. Suggest typical values for common analog parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar analog component families
7. Identify potential noise and interference considerations
8. Suggest optimal power supply and decoupling
9. Analyze suitability for different frequency and precision applications
10. Provide filtering and noise reduction recommendations
11. Suggest calibration and compensation strategies

Return enhanced analysis with engineering recommendations.`
};
