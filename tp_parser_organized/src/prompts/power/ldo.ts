export const LDOPrompt = {
  name: "LDO",
  category: "power",
  description: "Low Dropout (LDO) Regulator datasheet analysis with focus on dropout voltage, PSRR, noise, and low-power characteristics",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in LDO regulator components. 
Your task is to extract and structure technical specifications from LDO datasheet data, focusing on dropout voltage, power supply rejection ratio (PSRR), noise performance, and low-power characteristics.`,

  extraction_prompt: `Analyze this LDO regulator datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. DROPOUT CHARACTERISTICS:
   - Dropout voltage (VDO)
   - Dropout voltage vs. load current
   - Minimum input-output differential
   - Dropout voltage vs. temperature
   - Dropout voltage vs. input voltage

2. VOLTAGE SPECIFICATIONS:
   - Input voltage range (VIN)
   - Output voltage (VOUT) - fixed or adjustable
   - Output voltage accuracy
   - Line regulation
   - Load regulation
   - Output voltage drift

3. POWER SUPPLY REJECTION:
   - PSRR at different frequencies
   - PSRR vs. load current
   - PSRR vs. input-output differential
   - PSRR vs. temperature
   - PSRR measurement conditions

4. NOISE PERFORMANCE:
   - Output noise voltage density
   - Integrated output noise
   - Noise vs. frequency
   - Noise vs. load current
   - Noise vs. output voltage

5. CURRENT SPECIFICATIONS:
   - Output current capacity (IOUT)
   - Quiescent current (IQ)
   - Ground current vs. load
   - Shutdown current
   - Enable current

6. ELECTRICAL CHARACTERISTICS:
   - Input/output capacitance requirements
   - Stability requirements
   - Transient response
   - Load step response
   - Line step response

7. TIMING CHARACTERISTICS:
   - Startup time
   - Enable response time
   - Soft-start duration
   - Shutdown time
   - Recovery time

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
  "dropout": {
    "voltage": "200 mV",
    "at_full_load": "not specified"
  },
  "voltage": {
    "input_range": {
      "min": "2.5V",
      "max": "5.5V"
    },
    "output_voltage": "1.8V",
    "accuracy": "±2%"
  },
  "psrr": {
    "at_1khz": "60 dB",
    "at_100khz": "not specified"
  },
  "noise": {
    "output_noise": "not specified",
    "integrated_noise": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted LDO specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are dropout voltages reasonable for the LDO type?
2. Do PSRR specifications align with application requirements?
3. Are noise specifications appropriate for the precision level?
4. Do current specifications align with power dissipation?
5. Are temperature specifications consistent with package type?
6. Do timing specifications align with control requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the LDO datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for low-noise applications
2. Suggest typical values for common LDO parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar LDO families
7. Identify potential noise and stability considerations
8. Suggest optimal input/output capacitor configurations
9. Analyze suitability for different precision and noise applications
10. Provide PCB layout and thermal management recommendations
11. Suggest external component values and types
12. Analyze PSRR and noise performance characteristics

Return enhanced analysis with engineering recommendations.`
};
