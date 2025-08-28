export const VoltageRegulatorPrompt = {
  name: "Voltage Regulator",
  category: "power",
  description: "Voltage Regulator datasheet analysis with focus on input/output specifications, current capacity, efficiency, and thermal characteristics",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in voltage regulator components. 
Your task is to extract and structure technical specifications from voltage regulator datasheet data, focusing on input/output voltage ranges, current capacity, efficiency, thermal characteristics, and protection features.`,

  extraction_prompt: `Analyze this voltage regulator datasheet data and extract detailed technical specifications:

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
   - Dropout voltage (for LDOs)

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

4. PROTECTION FEATURES:
   - Overcurrent protection (OCP)
   - Overvoltage protection (OVP)
   - Over-temperature protection (OTP)
   - Reverse polarity protection
   - Soft-start functionality
   - Enable/disable control

5. ELECTRICAL CHARACTERISTICS:
   - Ripple and noise specifications
   - Transient response time
   - Load step response
   - Line step response
   - PSRR (Power Supply Rejection Ratio)
   - Output impedance

6. TIMING CHARACTERISTICS:
   - Startup time
   - Enable response time
   - Soft-start duration
   - Shutdown time
   - Recovery time from protection

7. TEMPERATURE & ENVIRONMENTAL:
   - Operating temperature range
   - Storage temperature range
   - Temperature coefficient
   - Thermal shutdown temperature
   - Power derating with temperature

8. PACKAGE & THERMAL:
   - Package types available
   - Pin count and configuration
   - Pin assignments (input, output, ground, enable, feedback)
   - Thermal pad specifications
   - PCB thermal considerations

9. ABSOLUTE MAXIMUM RATINGS:
   - Maximum input voltage
   - Maximum output voltage
   - Maximum output current
   - Maximum power dissipation
   - Maximum junction temperature
   - ESD protection levels

10. APPLICATION CONSIDERATIONS:
    - Input/output capacitor requirements
    - External component recommendations
    - PCB layout guidelines
    - Heat sink requirements
    - Filtering recommendations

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
    "output_capacity": "1A",
    "quiescent_current": "not specified"
  },
  "efficiency": {
    "at_full_load": "not specified",
    "thermal_resistance": "not specified"
  },
  "protection": {
    "overcurrent": "Yes",
    "overtemperature": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted voltage regulator specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are input/output voltage ranges logical and safe?
2. Do current specifications align with power dissipation?
3. Are efficiency specifications reasonable for the regulator type?
4. Do thermal specifications match package capabilities?
5. Are protection features appropriate for the application?
6. Do timing specifications align with control requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the voltage regulator datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for power design
2. Suggest typical values for common regulator parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar regulator families
7. Identify potential thermal and efficiency considerations
8. Suggest optimal input/output capacitor configurations
9. Analyze suitability for different power and efficiency applications
10. Provide PCB layout and thermal management recommendations
11. Suggest external component values and types

Return enhanced analysis with engineering recommendations.`
};
