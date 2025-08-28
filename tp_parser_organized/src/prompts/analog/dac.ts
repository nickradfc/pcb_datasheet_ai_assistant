export const DACPrompt = {
  name: "DAC",
  category: "analog",
  description: "Digital-to-Analog Converter (DAC) datasheet analysis with focus on resolution, settling time, accuracy, and output characteristics",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in DAC components. 
Your task is to extract and structure technical specifications from DAC datasheet data, focusing on resolution, settling time, accuracy, output ranges, and conversion performance.`,

  extraction_prompt: `Analyze this DAC datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. CONVERSION SPECIFICATIONS:
   - Resolution (bits)
   - Update rate (fS)
   - Settling time
   - Throughput rate
   - Number of channels
   - Channel multiplexing

2. ACCURACY & LINEARITY:
   - Integral nonlinearity (INL)
   - Differential nonlinearity (DNL)
   - Offset error
   - Gain error
   - Total unadjusted error (TUE)
   - Missing codes

3. OUTPUT SPECIFICATIONS:
   - Output voltage range (VOUT)
   - Output current range (IOUT)
   - Output impedance
   - Output drive capability
   - Output protection features
   - Output buffer specifications

4. REFERENCE & CLOCK:
   - Reference voltage (VREF)
   - Reference accuracy and stability
   - Clock frequency requirements
   - Clock jitter specifications
   - Internal/external reference options

5. INPUT & INTERFACE:
   - Input format (parallel, serial, SPI, I2C, etc.)
   - Input data rate
   - Input coding (binary, two's complement, etc.)
   - Interface timing specifications
   - Control signal requirements

6. POWER SPECIFICATIONS:
   - Supply voltage range (VDD, VCC)
   - Supply current (IDD, ICC)
   - Power consumption modes
   - Power-down current
   - Power supply rejection ratio (PSRR)

7. TIMING CHARACTERISTICS:
   - Setup and hold times
   - Clock to output delay
   - Data valid timing
   - Interface timing diagrams
   - Update timing

8. TEMPERATURE & ENVIRONMENTAL:
   - Operating temperature range
   - Temperature coefficient of accuracy
   - Temperature drift specifications
   - Thermal resistance

9. PACKAGE & PINOUT:
   - Package types available
   - Pin count and configuration
   - Pin assignments (digital inputs, analog outputs, power, ground)
   - Special function pins (reference, clock, control)

10. ABSOLUTE MAXIMUM RATINGS:
    - Maximum supply voltage
    - Maximum output voltage/current
    - Maximum reference voltage
    - Maximum clock frequency
    - ESD protection levels

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "conversion": {
    "resolution": "16 bits",
    "update_rate": "1 MSPS",
    "channels": "4"
  },
  "accuracy": {
    "inl": "±2 LSB",
    "dnl": "±1 LSB",
    "offset_error": "not specified"
  },
  "output": {
    "voltage_range": "0V to VREF",
    "current_capability": "not specified"
  },
  "reference": {
    "voltage": "2.5V",
    "accuracy": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted DAC specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are resolution and update rate specifications consistent?
2. Do accuracy specifications align with resolution?
3. Are output ranges compatible with reference voltage?
4. Do timing specifications align with update rate?
5. Are power specifications reasonable for the performance level?
6. Do interface specifications match the application requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the DAC datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for signal generation
2. Suggest typical values for common DAC parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar DAC families
7. Identify potential noise and interference considerations
8. Suggest optimal reference and clock configurations
9. Analyze suitability for different precision and speed applications
10. Provide output buffer and filtering recommendations
11. Suggest calibration and compensation strategies

Return enhanced analysis with engineering recommendations.`
};
