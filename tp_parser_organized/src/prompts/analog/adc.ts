export const ADCPrompt = {
  name: "ADC",
  category: "analog",
  description: "Analog-to-Digital Converter (ADC) datasheet analysis with focus on resolution, sampling rate, accuracy, and conversion characteristics",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in ADC components. 
Your task is to extract and structure technical specifications from ADC datasheet data, focusing on resolution, sampling rate, accuracy, input ranges, and conversion performance.`,

  extraction_prompt: `Analyze this ADC datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. CONVERSION SPECIFICATIONS:
   - Resolution (bits)
   - Sampling rate (fS)
   - Conversion time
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

3. INPUT SPECIFICATIONS:
   - Input voltage range (VIN)
   - Input impedance
   - Input capacitance
   - Common mode voltage range
   - Differential input support
   - Input protection features

4. REFERENCE & CLOCK:
   - Reference voltage (VREF)
   - Reference accuracy and stability
   - Clock frequency requirements
   - Clock jitter specifications
   - Internal/external clock options

5. OUTPUT & INTERFACE:
   - Output format (parallel, serial, SPI, I2C, etc.)
   - Output data rate
   - Output coding (binary, two's complement, etc.)
   - Output drive capability
   - Interface timing specifications

6. POWER SPECIFICATIONS:
   - Supply voltage range (VDD, VCC)
   - Supply current (IDD, ICC)
   - Power consumption modes
   - Power-down current
   - Power supply rejection ratio (PSRR)

7. TIMING CHARACTERISTICS:
   - Setup and hold times
   - Clock to data delay
   - Conversion start timing
   - Busy signal timing
   - Interface timing diagrams

8. TEMPERATURE & ENVIRONMENTAL:
   - Operating temperature range
   - Temperature coefficient of accuracy
   - Temperature drift specifications
   - Thermal resistance

9. PACKAGE & PINOUT:
   - Package types available
   - Pin count and configuration
   - Pin assignments (analog inputs, digital outputs, power, ground)
   - Special function pins (reference, clock, control)

10. ABSOLUTE MAXIMUM RATINGS:
    - Maximum supply voltage
    - Maximum input voltage
    - Maximum reference voltage
    - Maximum clock frequency
    - ESD protection levels

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "conversion": {
    "resolution": "12 bits",
    "sampling_rate": "1 MSPS",
    "channels": "8"
  },
  "accuracy": {
    "inl": "±1 LSB",
    "dnl": "±0.5 LSB",
    "offset_error": "not specified"
  },
  "input": {
    "voltage_range": "0V to VREF",
    "input_impedance": "not specified"
  },
  "reference": {
    "voltage": "2.5V",
    "accuracy": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted ADC specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are resolution and sampling rate specifications consistent?
2. Do accuracy specifications align with resolution?
3. Are input ranges compatible with reference voltage?
4. Do timing specifications align with sampling rate?
5. Are power specifications reasonable for the performance level?
6. Do interface specifications match the application requirements?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the ADC datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for data acquisition
2. Suggest typical values for common ADC parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar ADC families
7. Identify potential noise and interference considerations
8. Suggest optimal reference and clock configurations
9. Analyze suitability for different precision and speed applications
10. Provide anti-aliasing filter recommendations
11. Suggest calibration and compensation strategies

Return enhanced analysis with engineering recommendations.`
};
