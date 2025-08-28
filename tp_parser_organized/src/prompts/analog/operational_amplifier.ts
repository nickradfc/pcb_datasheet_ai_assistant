export const OperationalAmplifierPrompt = {
  name: "Operational Amplifier",
  category: "analog",
  description: "Operational Amplifier (OpAmp) datasheet analysis with focus on gain, bandwidth, noise, offset, and performance characteristics",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in operational amplifier components. 
Your task is to extract and structure technical specifications from OpAmp datasheet data, focusing on gain characteristics, bandwidth, noise performance, offset specifications, and application considerations.`,

  extraction_prompt: `Analyze this operational amplifier datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. GAIN CHARACTERISTICS:
   - Open-loop gain (AOL) at different frequencies
   - Gain bandwidth product (GBW)
   - Unity gain bandwidth
   - Gain margin and phase margin
   - Closed-loop gain stability

2. FREQUENCY RESPONSE:
   - Bandwidth specifications
   - Slew rate (SR)
   - Settling time
   - Rise time and fall time
   - Frequency response curves

3. NOISE PERFORMANCE:
   - Input voltage noise density (en)
   - Input current noise density (in)
   - Total harmonic distortion (THD)
   - Signal-to-noise ratio (SNR)
   - Noise figure

4. OFFSET SPECIFICATIONS:
   - Input offset voltage (VOS)
   - Input offset current (IOS)
   - Input bias current (IB)
   - Offset voltage drift with temperature
   - Offset voltage drift with time

5. POWER SPECIFICATIONS:
   - Supply voltage range (VCC, VEE)
   - Supply current (ICC, IEE)
   - Power consumption
   - Power supply rejection ratio (PSRR)
   - Common mode rejection ratio (CMRR)

6. INPUT/OUTPUT CHARACTERISTICS:
   - Input voltage range
   - Output voltage swing
   - Input impedance
   - Output impedance
   - Common mode input range

7. TEMPERATURE & ENVIRONMENTAL:
   - Operating temperature range
   - Storage temperature range
   - Thermal resistance
   - Power derating curves

8. PACKAGE & PINOUT:
   - Package types available
   - Pin count and configuration
   - Pin assignments (inverting, non-inverting, output, power)
   - Special function pins (offset null, compensation)

9. ABSOLUTE MAXIMUM RATINGS:
   - Maximum supply voltage
   - Maximum input voltage
   - Maximum output current
   - Maximum power dissipation
   - ESD protection levels

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "gain": {
    "open_loop_gain": "100 dB",
    "gain_bandwidth_product": "1 MHz",
    "unity_gain_bandwidth": "not specified"
  },
  "frequency_response": {
    "slew_rate": "0.5 V/μs",
    "bandwidth": "not specified"
  },
  "noise": {
    "input_voltage_noise": "not specified",
    "input_current_noise": "not specified"
  },
  "offset": {
    "input_offset_voltage": "2 mV",
    "input_bias_current": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted OpAmp specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are gain specifications consistent with bandwidth?
2. Do noise specifications align with gain and bandwidth?
3. Are offset specifications reasonable for the OpAmp type?
4. Do power specifications match supply voltage ranges?
5. Are temperature ranges consistent with package type?
6. Do slew rate and bandwidth specifications align?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the OpAmp datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for analog design
2. Suggest typical values for common OpAmp parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar OpAmp families
7. Identify potential stability and compensation requirements
8. Suggest optimal power supply and decoupling
9. Analyze suitability for different frequency and precision applications
10. Provide feedback network recommendations

Return enhanced analysis with engineering recommendations.`
};
