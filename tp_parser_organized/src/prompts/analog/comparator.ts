export const ComparatorPrompt = {
  name: "Comparator",
  category: "analog",
  description: "Comparator datasheet analysis with focus on response time, hysteresis, input ranges, and output characteristics",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in comparator components. 
Your task is to extract and structure technical specifications from comparator datasheet data, focusing on response time, hysteresis, input ranges, output characteristics, and switching performance.`,

  extraction_prompt: `Analyze this comparator datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. SWITCHING CHARACTERISTICS:
   - Response time (propagation delay)
   - Rise and fall times
   - Propagation delay mismatch
   - Overdrive recovery time
   - Hysteresis specifications
   - Input overdrive requirements

2. INPUT SPECIFICATIONS:
   - Input voltage range (VIN)
   - Input offset voltage (VOS)
   - Input bias current (IB)
   - Input offset current (IOS)
   - Common mode input range
   - Input impedance

3. OUTPUT CHARACTERISTICS:
   - Output voltage levels (VOH, VOL)
   - Output drive capability
   - Output current limits
   - Output impedance
   - Output protection features
   - Open-collector/open-drain options

4. TIMING SPECIFICATIONS:
   - Propagation delay (tPLH, tPHL)
   - Setup and hold times
   - Minimum pulse width
   - Clock to output delay
   - Enable/disable timing

5. POWER SPECIFICATIONS:
   - Supply voltage range (VCC, VEE)
   - Supply current (ICC, IEE)
   - Power consumption
   - Power-down current
   - Power supply rejection ratio (PSRR)

6. HYSTERESIS & FEEDBACK:
   - Internal hysteresis
   - External hysteresis configuration
   - Positive feedback requirements
   - Schmitt trigger behavior
   - Noise immunity characteristics

7. TEMPERATURE & ENVIRONMENTAL:
   - Operating temperature range
   - Temperature coefficient of offset
   - Temperature drift specifications
   - Thermal resistance

8. PACKAGE & PINOUT:
   - Package types available
   - Pin count and configuration
   - Pin assignments (inverting, non-inverting, output, power, ground)
   - Special function pins (enable, latch, reference)

9. ABSOLUTE MAXIMUM RATINGS:
   - Maximum supply voltage
   - Maximum input voltage
   - Maximum output voltage/current
   - Maximum power dissipation
   - ESD protection levels

10. APPLICATION CONSIDERATIONS:
    - Recommended operating conditions
    - External component requirements
    - PCB layout considerations
    - Noise reduction techniques
    - Hysteresis configuration

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "switching": {
    "response_time": "20 ns",
    "hysteresis": "5 mV",
    "overdrive": "not specified"
  },
  "input": {
    "voltage_range": "±15V",
    "offset_voltage": "2 mV",
    "bias_current": "not specified"
  },
  "output": {
    "voltage_levels": {
      "high": "VCC - 0.5V",
      "low": "0.5V"
    },
    "drive_capability": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted comparator specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are response time specifications consistent with supply voltage?
2. Do input ranges align with supply voltage specifications?
3. Are output specifications compatible with logic levels?
4. Do hysteresis specifications provide adequate noise immunity?
5. Are power specifications reasonable for the performance level?
6. Do timing specifications align with application requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the comparator datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for switching applications
2. Suggest typical values for common comparator parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar comparator families
7. Identify potential noise and interference considerations
8. Suggest optimal hysteresis configurations
9. Analyze suitability for different speed and precision applications
10. Provide noise reduction and filtering recommendations
11. Suggest optimal power supply and decoupling
12. Analyze switching performance and stability

Return enhanced analysis with engineering recommendations.`
};
