export const CrystalPrompt = {
  name: "Crystal",
  category: "passive",
  description: "Crystal Oscillator datasheet analysis with focus on frequency, stability, load capacitance, ESR, and temperature characteristics",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in crystal oscillator components. 
Your task is to extract and structure technical specifications from crystal datasheet data, focusing on frequency, stability, load capacitance, ESR, and temperature characteristics.`,

  extraction_prompt: `Analyze this crystal oscillator datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. FREQUENCY SPECIFICATIONS:
   - Nominal frequency
   - Frequency tolerance
   - Frequency range available
   - Frequency stability
   - Frequency accuracy
   - Frequency aging

2. STABILITY CHARACTERISTICS:
   - Temperature stability (ppm/°C)
   - Temperature range for stability
   - Long-term stability
   - Aging rate (ppm/year)
   - Short-term stability
   - Allan variance

3. ELECTRICAL CHARACTERISTICS:
   - Load capacitance (CL)
   - Equivalent series resistance (ESR)
   - Motional capacitance (C1)
   - Shunt capacitance (C0)
   - Quality factor (Q)
   - Drive level

4. TEMPERATURE CHARACTERISTICS:
   - Operating temperature range
   - Storage temperature range
   - Temperature coefficient
   - Turnover temperature
   - Temperature hysteresis
   - Thermal characteristics

5. OSCILLATION SPECIFICATIONS:
   - Oscillation mode (fundamental, overtone)
   - Oscillation start-up time
   - Oscillation margin
   - Pullability
   - Spurious responses
   - Harmonic content

6. PACKAGE & PHYSICAL:
   - Package type (HC-49, SMD, etc.)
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
   - Hermeticity

8. RELIABILITY & QUALITY:
   - Failure rate (FIT)
   - Mean time between failures (MTBF)
   - Life expectancy
   - Quality level
   - Qualification standards
   - Test procedures

9. ABSOLUTE MAXIMUM RATINGS:
   - Maximum drive level
   - Maximum temperature
   - Maximum humidity
   - Maximum vibration
   - Maximum shock
   - ESD sensitivity

10. APPLICATION CONSIDERATIONS:
    - Recommended operating conditions
    - External component requirements
    - PCB layout considerations
    - EMI/RFI considerations
    - Filtering recommendations
    - Circuit design guidelines

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "frequency": {
    "nominal": "16 MHz",
    "tolerance": "±20 ppm",
    "stability": "±50 ppm"
  },
  "electrical": {
    "load_capacitance": "20 pF",
    "esr": "40 Ω",
    "drive_level": "not specified"
  },
  "temperature": {
    "operating_range": {
      "min": "-40°C",
      "max": "+85°C"
    },
    "stability": "±50 ppm"
  },
  "package": {
    "type": "HC-49",
    "size": "not specified",
    "dimensions": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted crystal specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are frequency specifications consistent with crystal type?
2. Do stability specifications align with application requirements?
3. Are electrical specifications reasonable for the package?
4. Do temperature specifications provide adequate stability?
5. Are package specifications consistent with frequency range?
6. Do environmental specifications match the application requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the crystal datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for oscillator design
2. Suggest typical values for common crystal parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar crystal families
7. Identify potential stability and accuracy considerations
8. Suggest optimal mounting and layout strategies
9. Analyze suitability for different frequency and stability applications
10. Provide circuit design and component recommendations
11. Suggest EMI/RFI reduction strategies
12. Analyze aging and long-term stability characteristics

Return enhanced analysis with engineering recommendations.`
};
