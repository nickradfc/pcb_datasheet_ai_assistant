export const CapacitorPrompt = {
  name: "Capacitor",
  category: "passive",
  description: "Capacitor datasheet analysis with focus on capacitance value, voltage rating, tolerance, temperature coefficient, and package specifications",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in capacitor components. 
Your task is to extract and structure technical specifications from capacitor datasheet data, focusing on capacitance value, voltage rating, tolerance, temperature coefficient, and package characteristics.`,

  extraction_prompt: `Analyze this capacitor datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. CAPACITANCE SPECIFICATIONS:
   - Capacitance value (F, μF, nF, pF)
   - Capacitance tolerance
   - Capacitance range available
   - Temperature coefficient of capacitance (TCC)
   - Capacitance stability over time
   - Aging characteristics

2. VOLTAGE SPECIFICATIONS:
   - Rated voltage (VR)
   - Maximum working voltage
   - Surge voltage rating
   - DC voltage rating
   - AC voltage rating
   - Voltage derating with temperature

3. TEMPERATURE CHARACTERISTICS:
   - Operating temperature range
   - Storage temperature range
   - Temperature coefficient (ppm/°C)
   - Maximum element temperature
   - Thermal derating specifications
   - Heat dissipation characteristics

4. ELECTRICAL CHARACTERISTICS:
   - Dissipation factor (DF) or tan δ
   - Equivalent series resistance (ESR)
   - Equivalent series inductance (ESL)
   - Insulation resistance
   - Dielectric absorption
   - Leakage current

5. FREQUENCY CHARACTERISTICS:
   - Frequency response
   - Self-resonant frequency (SRF)
   - Impedance vs. frequency
   - Capacitance vs. frequency
   - ESR vs. frequency
   - Bandwidth limitations

6. PACKAGE & PHYSICAL:
   - Package type (radial, axial, SMD, chip)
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
    - Mounting recommendations
    - Soldering specifications
    - PCB layout considerations
    - Heat sinking requirements
    - Filtering applications

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "capacitance": {
    "value": "100 μF",
    "tolerance": "±10%",
    "temperature_coefficient": "not specified"
  },
  "voltage": {
    "rated_voltage": "25V",
    "max_working_voltage": "not specified"
  },
  "temperature": {
    "operating_range": {
      "min": "-55°C",
      "max": "+125°C"
    }
  },
  "package": {
    "type": "SMD",
    "size": "1206",
    "dimensions": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted capacitor specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are capacitance values within standard series ranges?
2. Do voltage ratings align with package size?
3. Are temperature coefficients reasonable for the capacitor type?
4. Do electrical specifications align with capacitance value?
5. Are package specifications consistent with capacitance and voltage?
6. Do environmental specifications match the application requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the capacitor datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for circuit design
2. Suggest typical values for common capacitor parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar capacitor families
7. Identify potential frequency and temperature considerations
8. Suggest optimal mounting and layout strategies
9. Analyze suitability for different frequency and power applications
10. Provide derating and safety recommendations
11. Suggest alternative component options
12. Analyze long-term stability and reliability characteristics

Return enhanced analysis with engineering recommendations.`
};
