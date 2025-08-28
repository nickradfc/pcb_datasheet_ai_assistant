export const GenericSensorPrompt = {
  name: "Generic Sensor",
  category: "sensor",
  description: "Generic sensor component datasheet analysis for proximity, optical, magnetic, and other specialized sensor types",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in sensor components. 
Your task is to extract and structure technical specifications from sensor datasheet data, focusing on measurement capabilities, accuracy, response characteristics, and application considerations.`,

  extraction_prompt: `Analyze this sensor component datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. SENSING SPECIFICATIONS:
   - Sensing principle and type
   - Measurement range and units
   - Resolution and accuracy
   - Sensitivity specifications
   - Detection limits
   - Calibration requirements

2. PERFORMANCE CHARACTERISTICS:
   - Response time
   - Recovery time
   - Hysteresis specifications
   - Long-term stability
   - Repeatability specifications
   - Linearity specifications

3. ELECTRICAL CHARACTERISTICS:
   - Supply voltage range (VDD, VCC)
   - Supply current (IDD, ICC)
   - Power consumption modes
   - Output specifications
   - Output impedance
   - Power-down current

4. INTERFACE & COMMUNICATION:
   - Output type (analog, digital, PWM, frequency, etc.)
   - Communication protocol (if digital)
   - Data rate/sampling frequency
   - Data format and coding
   - Calibration data storage
   - Interrupt functionality

5. ENVIRONMENTAL SPECIFICATIONS:
   - Operating temperature range
   - Storage temperature range
   - Humidity range
   - Pressure range
   - Chemical resistance
   - Environmental protection rating

6. CALIBRATION & COMPENSATION:
   - Temperature compensation
   - Environmental compensation
   - Factory calibration
   - User calibration capabilities
   - Calibration procedures
   - Compensation algorithms

7. TIMING CHARACTERISTICS:
   - Startup time
   - Response time
   - Update rate
   - Calibration time
   - Recovery time from power-down
   - Time between measurements

8. PACKAGE & MOUNTING:
   - Package types available
   - Pin count and configuration
   - Pin assignments (power, ground, communication, interrupt)
   - Mounting considerations
   - Environmental sealing
   - PCB layout requirements

9. ABSOLUTE MAXIMUM RATINGS:
   - Maximum supply voltage
   - Maximum output voltage/current
   - Maximum environmental conditions
   - Maximum temperature
   - Maximum power dissipation
   - ESD protection levels

10. APPLICATION CONSIDERATIONS:
    - Recommended operating conditions
    - External component requirements
    - Filtering recommendations
    - Calibration procedures
    - Maintenance requirements
    - Interference considerations

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "sensing": {
    "type": "Proximity",
    "range": "0 to 100 mm",
    "accuracy": "±2 mm",
    "resolution": "not specified"
  },
  "performance": {
    "response_time": "10 ms",
    "stability": "not specified",
    "repeatability": "not specified"
  },
  "electrical": {
    "supply_voltage": {
      "min": "3.0V",
      "max": "5.5V"
    },
    "supply_current": "not specified"
  },
  "interface": {
    "output_type": "Digital",
    "communication": "I2C",
    "data_rate": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted sensor specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are sensing specifications consistent with sensor type?
2. Do accuracy specifications align with resolution?
3. Are electrical specifications reasonable for the package?
4. Do interface specifications match the application requirements?
5. Are environmental specifications consistent with package type?
6. Do response time specifications align with application needs?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the sensor datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for sensor applications
2. Suggest typical values for common sensor parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar sensor families
7. Identify potential accuracy and calibration considerations
8. Suggest optimal mounting and environmental protection
9. Analyze suitability for different measurement applications
10. Provide calibration and compensation recommendations
11. Suggest noise reduction and filtering strategies
12. Analyze long-term stability and drift characteristics

Return enhanced analysis with engineering recommendations.`
};
