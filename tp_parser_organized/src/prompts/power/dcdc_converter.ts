export const DCDCConverterPrompt = {
  name: "DC-DC Converter",
  category: "power",
  description: "DC-DC Converter datasheet analysis with focus on input/output specifications, efficiency, switching frequency, and protection features",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in DC-DC converter components. 
Your task is to extract and structure technical specifications from DC-DC converter datasheet data, focusing on input/output voltage ranges, current capacity, efficiency, switching characteristics, and protection features.`,

  extraction_prompt: `Analyze this DC-DC converter datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. VOLTAGE SPECIFICATIONS:
   - Input voltage range (VIN)
   - Output voltage (VOUT) - fixed or adjustable
   - Output voltage accuracy
   - Line regulation
   - Load regulation
   - Ripple and noise specifications

2. CURRENT SPECIFICATIONS:
   - Output current capacity (IOUT)
   - Peak current capability
   - Current limiting threshold
   - Short circuit current
   - Quiescent current (IQ)
   - Shutdown current

3. EFFICIENCY & PERFORMANCE:
   - Efficiency at different load currents
   - Efficiency vs. input voltage
   - Power dissipation
   - Thermal resistance (θJA, θJC)
   - Junction temperature limits
   - Derating curves

4. SWITCHING CHARACTERISTICS:
   - Switching frequency
   - Frequency range (if adjustable)
   - Duty cycle range
   - Rise and fall times
   - Dead time specifications
   - Synchronization capabilities

5. PROTECTION FEATURES:
   - Overcurrent protection (OCP)
   - Overvoltage protection (OVP)
   - Over-temperature protection (OTP)
   - Under-voltage lockout (UVLO)
   - Soft-start functionality
   - Enable/disable control

6. ELECTRICAL CHARACTERISTICS:
   - Input/output capacitance requirements
   - Inductor specifications
   - Feedback network requirements
   - Compensation requirements
   - Input/output filtering

7. TIMING CHARACTERISTICS:
   - Startup time
   - Enable response time
   - Soft-start duration
   - Shutdown time
   - Recovery time from protection

8. TEMPERATURE & ENVIRONMENTAL:
   - Operating temperature range
   - Storage temperature range
   - Temperature coefficient
   - Thermal shutdown temperature
   - Power derating with temperature

9. PACKAGE & THERMAL:
   - Package types available
   - Pin count and configuration
   - Pin assignments (input, output, ground, enable, feedback)
   - Thermal pad specifications
   - PCB thermal considerations

10. ABSOLUTE MAXIMUM RATINGS:
    - Maximum input voltage
    - Maximum output voltage
    - Maximum output current
    - Maximum power dissipation
    - Maximum junction temperature
    - ESD protection levels

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "voltage": {
    "input_range": {
      "min": "4.5V",
      "max": "40V"
    },
    "output_voltage": "3.3V",
    "accuracy": "±2%"
  },
  "current": {
    "output_capacity": "3A",
    "quiescent_current": "not specified"
  },
  "efficiency": {
    "at_full_load": "90%",
    "switching_frequency": "500 kHz"
  }
}`,

  validation_prompt: `Validate the extracted DC-DC converter specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are input/output voltage ranges logical and safe?
2. Do current specifications align with power dissipation?
3. Are efficiency specifications reasonable for the converter type?
4. Do switching frequency specifications align with application requirements?
5. Are thermal specifications consistent with package capabilities?
6. Do protection features provide adequate safety?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the DC-DC converter datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for power design
2. Suggest typical values for common DC-DC converter parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar converter families
7. Identify potential thermal and efficiency considerations
8. Suggest optimal input/output capacitor and inductor configurations
9. Analyze suitability for different power and efficiency applications
10. Provide PCB layout and thermal management recommendations
11. Suggest external component values and types
12. Analyze EMI/EMC considerations

Return enhanced analysis with engineering recommendations.`
};
