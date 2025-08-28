export const TemperatureSensorPrompt = {
  name: "Temperature Sensor",
  category: "sensor",
  description: "Temperature Sensor datasheet analysis with focus on accuracy, range, response time, interface, and calibration specifications",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in temperature sensor components. 
Your task is to extract and structure technical specifications from temperature sensor datasheet data, focusing on accuracy, temperature range, response time, interface options, and calibration features.`,

  extraction_prompt: `Analyze this temperature sensor datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. TEMPERATURE SPECIFICATIONS:
   - Operating temperature range
   - Storage temperature range
   - Temperature accuracy (absolute, relative)
   - Temperature resolution
   - Temperature coefficient
   - Hysteresis specifications

2. SENSING CHARACTERISTICS:
   - Sensing element type (thermistor, RTD, thermocouple, IC)
   - Response time (τ63%, τ90%)
   - Thermal time constant
   - Self-heating effects
   - Thermal resistance
   - Heat dissipation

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
   - Calibration temperature range
   - Non-linearity specifications
   - Repeatability specifications

5. INTERFACE & COMMUNICATION:
   - Output type (analog, digital, PWM, frequency)
   - Digital interface (I2C, SPI, UART, etc.)
   - Data resolution (bits)
   - Update rate/sampling frequency
   - Communication speed
   - Address configuration

6. ENVIRONMENTAL SPECIFICATIONS:
   - Humidity range
   - Pressure range
   - Vibration tolerance
   - Shock resistance
   - EMC immunity
   - Environmental protection rating

7. PACKAGE & MOUNTING:
   - Package types available
   - Pin count and configuration
   - Pin assignments (power, ground, output, communication)
   - Mounting considerations
   - Thermal considerations
   - PCB layout requirements

8. ABSOLUTE MAXIMUM RATINGS:
   - Maximum supply voltage
   - Maximum output voltage/current
   - Maximum temperature
   - Maximum power dissipation
   - ESD protection levels
   - Reverse polarity protection

9. APPLICATION CONSIDERATIONS:
   - Recommended operating conditions
   - External component requirements
   - Filtering recommendations
   - Calibration procedures
   - Error handling recommendations

10. PERFORMANCE METRICS:
    - Signal-to-noise ratio (SNR)
    - Dynamic range
    - Bandwidth
    - Settling time
    - Recovery time from overload

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "temperature": {
    "operating_range": {
      "min": "-40°C",
      "max": "+125°C"
    },
    "accuracy": "±0.5°C",
    "resolution": "0.0625°C"
  },
  "sensing": {
    "response_time": "not specified",
    "sensing_element": "IC"
  },
  "electrical": {
    "supply_voltage": {
      "min": "2.7V",
      "max": "5.5V"
    },
    "supply_current": "not specified"
  },
  "interface": {
    "output_type": "Digital",
    "communication": "I2C",
    "resolution": "12 bits"
  }
}`,

  validation_prompt: `Validate the extracted temperature sensor specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are temperature ranges consistent with sensor type?
2. Do accuracy specifications align with resolution?
3. Are electrical specifications reasonable for the package?
4. Do interface specifications match the application requirements?
5. Are environmental specifications consistent with package type?
6. Do response time specifications align with thermal characteristics?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the temperature sensor datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for temperature measurement
2. Suggest typical values for common temperature sensor parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar temperature sensor families
7. Identify potential accuracy and calibration considerations
8. Suggest optimal mounting and thermal management
9. Analyze suitability for different temperature and accuracy applications
10. Provide calibration and compensation recommendations
11. Suggest noise reduction and filtering strategies
12. Analyze long-term stability and drift characteristics

Return enhanced analysis with engineering recommendations.`
};
