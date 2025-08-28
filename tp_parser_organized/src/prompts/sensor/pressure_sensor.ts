export const PressureSensorPrompt = {
  name: "Pressure Sensor",
  category: "sensor",
  description: "Pressure Sensor datasheet analysis with focus on pressure range, accuracy, response time, interface, and environmental specifications",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in pressure sensor components. 
Your task is to extract and structure technical specifications from pressure sensor datasheet data, focusing on pressure range, accuracy, response time, interface options, and environmental considerations.`,

  extraction_prompt: `Analyze this pressure sensor datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. PRESSURE SPECIFICATIONS:
   - Operating pressure range
   - Burst pressure rating
   - Proof pressure rating
   - Pressure accuracy (absolute, relative)
   - Pressure resolution
   - Pressure sensitivity
   - Hysteresis specifications

2. SENSING CHARACTERISTICS:
   - Sensing element type (piezoresistive, capacitive, etc.)
   - Response time (τ63%, τ90%)
   - Frequency response
   - Pressure overload capability
   - Long-term stability
   - Repeatability specifications

3. ELECTRICAL CHARACTERISTICS:
   - Supply voltage range (VDD, VCC)
   - Supply current (IDD, ICC)
   - Output voltage/current range
   - Output impedance
   - Load resistance/capacitance limits
   - Power consumption modes

4. ACCURACY & CALIBRATION:
   - Initial accuracy
   - Long-term stability
   - Calibration points
   - Calibration pressure range
   - Non-linearity specifications
   - Temperature compensation

5. INTERFACE & COMMUNICATION:
   - Output type (analog, digital, PWM, frequency)
   - Digital interface (I2C, SPI, UART, etc.)
   - Data resolution (bits)
   - Update rate/sampling frequency
   - Communication speed
   - Address configuration

6. ENVIRONMENTAL SPECIFICATIONS:
   - Operating temperature range
   - Storage temperature range
   - Humidity range
   - Vibration tolerance
   - Shock resistance
   - EMC immunity
   - Environmental protection rating

7. MEDIA COMPATIBILITY:
   - Media type compatibility
   - Chemical resistance
   - Corrosion resistance
   - Media temperature range
   - Media pressure range
   - Sealing specifications

8. PACKAGE & MOUNTING:
   - Package types available
   - Pin count and configuration
   - Pin assignments (power, ground, output, communication)
   - Mounting considerations
   - Pressure port specifications
   - PCB layout requirements

9. ABSOLUTE MAXIMUM RATINGS:
   - Maximum supply voltage
   - Maximum output voltage/current
   - Maximum pressure
   - Maximum temperature
   - Maximum power dissipation
   - ESD protection levels

10. APPLICATION CONSIDERATIONS:
    - Recommended operating conditions
    - External component requirements
    - Filtering recommendations
    - Calibration procedures
    - Error handling recommendations

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "pressure": {
    "operating_range": "0 to 100 kPa",
    "burst_pressure": "300 kPa",
    "accuracy": "±1% FS",
    "resolution": "not specified"
  },
  "sensing": {
    "element_type": "Piezoresistive",
    "response_time": "1 ms",
    "stability": "not specified"
  },
  "electrical": {
    "supply_voltage": {
      "min": "3.0V",
      "max": "5.5V"
    },
    "supply_current": "not specified"
  },
  "interface": {
    "output_type": "Analog",
    "communication": "not specified",
    "resolution": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted pressure sensor specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are pressure ranges consistent with sensor type?
2. Do accuracy specifications align with resolution?
3. Are electrical specifications reasonable for the package?
4. Do interface specifications match the application requirements?
5. Are environmental specifications consistent with package type?
6. Do response time specifications align with application needs?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the pressure sensor datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for pressure measurement
2. Suggest typical values for common pressure sensor parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar pressure sensor families
7. Identify potential accuracy and calibration considerations
8. Suggest optimal mounting and environmental protection
9. Analyze suitability for different pressure and accuracy applications
10. Provide calibration and compensation recommendations
11. Suggest noise reduction and filtering strategies
12. Analyze long-term stability and drift characteristics

Return enhanced analysis with engineering recommendations.`
};
