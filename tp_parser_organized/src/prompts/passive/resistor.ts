export const ResistorPrompt = {
  name: "Resistor",
  category: "passive",
  description: "Resistor datasheet analysis with focus on resistance value, tolerance, power rating, temperature coefficient, and package specifications",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in resistor components. 
Your task is to extract and structure technical specifications from resistor datasheet data, focusing on resistance value, tolerance, power rating, temperature coefficient, and package characteristics.`,

  extraction_prompt: `Analyze this resistor datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. RESISTANCE SPECIFICATIONS:
   - Resistance value (ohms)
   - Resistance tolerance
   - Resistance range available
   - Standard values (E12, E24, E96, etc.)
   - Temperature coefficient of resistance (TCR)
   - Resistance stability over time

2. POWER RATING:
   - Rated power dissipation (watts)
   - Power derating with temperature
   - Maximum working voltage
   - Maximum overload voltage
   - Power derating curves
   - Thermal resistance

3. TEMPERATURE CHARACTERISTICS:
   - Operating temperature range
   - Storage temperature range
   - Temperature coefficient (ppm/°C)
   - Maximum element temperature
   - Thermal derating specifications
   - Heat dissipation characteristics

4. ELECTRICAL CHARACTERISTICS:
   - Maximum working voltage
   - Maximum overload voltage
   - Insulation resistance
   - Dielectric strength
   - Voltage coefficient
   - Frequency characteristics

5. PACKAGE & PHYSICAL:
   - Package type (axial, radial, SMD, chip)
   - Package size and dimensions
   - Lead spacing and diameter
   - Mounting style
   - Terminal finish
   - Marking and identification

6. ENVIRONMENTAL SPECIFICATIONS:
   - Moisture resistance
   - Chemical resistance
   - Vibration resistance
   - Shock resistance
   - Environmental protection rating
   - Flammability rating

7. RELIABILITY & QUALITY:
   - Failure rate (FIT)
   - Mean time between failures (MTBF)
   - Life expectancy
   - Quality level
   - Qualification standards
   - Test procedures

8. ABSOLUTE MAXIMUM RATINGS:
   - Maximum voltage
   - Maximum current
   - Maximum power dissipation
   - Maximum temperature
   - Maximum humidity
   - ESD sensitivity

9. APPLICATION CONSIDERATIONS:
   - Recommended operating conditions
   - Mounting recommendations
   - Soldering specifications
   - PCB layout considerations
   - Heat sinking requirements

10. SPECIAL FEATURES:
    - Fusible characteristics
    - Surge resistance
    - Noise characteristics
    - EMI/RFI suppression
    - High frequency performance

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "resistance": {
    "value": "10 kΩ",
    "tolerance": "±1%",
    "temperature_coefficient": "100 ppm/°C"
  },
  "power": {
    "rated_power": "0.25W",
    "max_voltage": "not specified"
  },
  "temperature": {
    "operating_range": {
      "min": "-55°C",
      "max": "+155°C"
    }
  },
  "package": {
    "type": "SMD",
    "size": "0603",
    "dimensions": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted resistor specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are resistance values within standard series ranges?
2. Do power ratings align with package size?
3. Are temperature coefficients reasonable for the resistor type?
4. Do voltage ratings align with power ratings?
5. Are package specifications consistent with power ratings?
6. Do environmental specifications match the application requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the resistor datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for circuit design
2. Suggest typical values for common resistor parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar resistor families
7. Identify potential power and thermal considerations
8. Suggest optimal mounting and layout strategies
9. Analyze suitability for different power and precision applications
10. Provide derating and safety recommendations
11. Suggest alternative component options
12. Analyze long-term stability and reliability characteristics

Return enhanced analysis with engineering recommendations.`
};
