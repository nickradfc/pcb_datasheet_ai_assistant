export const InductorPrompt = {
  name: "Inductor",
  category: "passive",
  description: "Inductor datasheet analysis with focus on inductance value, current rating, DC resistance, saturation current, and frequency characteristics",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in inductor components. 
Your task is to extract and structure technical specifications from inductor datasheet data, focusing on inductance value, current rating, DC resistance, saturation current, and frequency characteristics.`,

  extraction_prompt: `Analyze this inductor datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. INDUCTANCE SPECIFICATIONS:
   - Inductance value (H, mH, μH, nH)
   - Inductance tolerance
   - Inductance range available
   - Temperature coefficient of inductance (TCI)
   - Inductance stability over time
   - Aging characteristics

2. CURRENT SPECIFICATIONS:
   - Rated current (IR)
   - Saturation current (ISAT)
   - RMS current rating
   - Peak current rating
   - Current derating with temperature
   - Current sharing capability

3. RESISTANCE CHARACTERISTICS:
   - DC resistance (DCR)
   - AC resistance at different frequencies
   - Resistance vs. temperature
   - Resistance vs. current
   - Power dissipation
   - Efficiency considerations

4. FREQUENCY CHARACTERISTICS:
   - Self-resonant frequency (SRF)
   - Frequency response
   - Impedance vs. frequency
   - Inductance vs. frequency
   - Q factor vs. frequency
   - Bandwidth limitations

5. TEMPERATURE CHARACTERISTICS:
   - Operating temperature range
   - Storage temperature range
   - Temperature coefficient (ppm/°C)
   - Maximum element temperature
   - Thermal derating specifications
   - Heat dissipation characteristics

6. CORE SPECIFICATIONS:
   - Core material type
   - Core permeability
   - Core losses
   - Core saturation characteristics
   - Core temperature effects
   - Core aging effects

7. PACKAGE & PHYSICAL:
   - Package type (radial, axial, SMD, chip, toroidal)
   - Package size and dimensions
   - Lead spacing and diameter
   - Mounting style
   - Terminal finish
   - Marking and identification

8. ENVIRONMENTAL SPECIFICATIONS:
   - Moisture resistance
   - Chemical resistance
   - Vibration resistance
   - Shock resistance
   - Environmental protection rating
   - Flammability rating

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
    - EMI/RFI considerations

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "inductance": {
    "value": "10 μH",
    "tolerance": "±10%",
    "temperature_coefficient": "not specified"
  },
  "current": {
    "rated_current": "2A",
    "saturation_current": "3A",
    "dc_resistance": "not specified"
  },
  "frequency": {
    "self_resonant_frequency": "50 MHz",
    "q_factor": "not specified"
  },
  "package": {
    "type": "SMD",
    "size": "1210",
    "dimensions": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted inductor specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are inductance values within standard series ranges?
2. Do current ratings align with package size and core material?
3. Are DC resistance specifications reasonable for the inductance value?
4. Do frequency specifications align with application requirements?
5. Are package specifications consistent with power handling?
6. Do environmental specifications match the application requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the inductor datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for circuit design
2. Suggest typical values for common inductor parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar inductor families
7. Identify potential frequency and temperature considerations
8. Suggest optimal mounting and layout strategies
9. Analyze suitability for different frequency and power applications
10. Provide derating and safety recommendations
11. Suggest alternative component options
12. Analyze core saturation and efficiency characteristics

Return enhanced analysis with engineering recommendations.`
};
