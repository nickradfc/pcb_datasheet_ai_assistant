export const MotionSensorPrompt = {
  name: "Motion Sensor",
  category: "sensor",
  description: "Motion Sensor (Accelerometer, Gyroscope, IMU) datasheet analysis with focus on range, resolution, accuracy, and motion detection capabilities",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in motion sensor components. 
Your task is to extract and structure technical specifications from motion sensor datasheet data, focusing on measurement ranges, resolution, accuracy, interface options, and motion detection capabilities.`,

  extraction_prompt: `Analyze this motion sensor datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. MOTION SPECIFICATIONS:
   - Accelerometer range (±g)
   - Gyroscope range (±°/s)
   - Magnetometer range (±gauss)
   - Resolution (bits)
   - Sensitivity specifications
   - Cross-axis sensitivity
   - Zero-g offset

2. ACCURACY & PERFORMANCE:
   - Initial accuracy
   - Long-term stability
   - Temperature drift
   - Non-linearity specifications
   - Hysteresis specifications
   - Repeatability
   - Allan variance

3. ELECTRICAL CHARACTERISTICS:
   - Supply voltage range (VDD, VCC)
   - Supply current (IDD, ICC)
   - Power consumption modes
   - Output voltage/current ranges
   - Output impedance
   - Power-down current

4. INTERFACE & COMMUNICATION:
   - Output type (analog, digital, SPI, I2C, etc.)
   - Data rate/sampling frequency
   - Communication speed
   - Data format and coding
   - FIFO capabilities
   - Interrupt functionality

5. FILTERING & PROCESSING:
   - Built-in digital filters
   - Filter bandwidth
   - Anti-aliasing filters
   - Low-pass filter options
   - High-pass filter options
   - Filter response characteristics

6. CALIBRATION & COMPENSATION:
   - Temperature compensation
   - Cross-axis compensation
   - Factory calibration
   - User calibration capabilities
   - Calibration procedures
   - Compensation algorithms

7. ENVIRONMENTAL SPECIFICATIONS:
   - Operating temperature range
   - Storage temperature range
   - Humidity range
   - Vibration tolerance
   - Shock resistance
   - EMC immunity
   - Environmental protection

8. TIMING CHARACTERISTICS:
   - Startup time
   - Response time
   - Latency specifications
   - Update rate
   - Synchronization capabilities
   - Time stamping

9. PACKAGE & MOUNTING:
   - Package types available
   - Pin count and configuration
   - Pin assignments (power, ground, communication, interrupt)
   - Mounting considerations
   - PCB layout requirements
   - Thermal considerations

10. ABSOLUTE MAXIMUM RATINGS:
    - Maximum supply voltage
    - Maximum output voltage/current
    - Maximum acceleration/rotation
    - Maximum temperature
    - Maximum power dissipation
    - ESD protection levels

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "motion": {
    "accelerometer_range": "±2g, ±4g, ±8g, ±16g",
    "gyroscope_range": "±250°/s, ±500°/s, ±1000°/s, ±2000°/s",
    "resolution": "16 bits",
    "sensitivity": "not specified"
  },
  "accuracy": {
    "initial_accuracy": "not specified",
    "temperature_drift": "not specified",
    "stability": "not specified"
  },
  "electrical": {
    "supply_voltage": {
      "min": "1.71V",
      "max": "3.6V"
    },
    "supply_current": "not specified"
  },
  "interface": {
    "communication": "SPI/I2C",
    "data_rate": "8 kHz",
    "fifo": "Yes"
  }
}`,

  validation_prompt: `Validate the extracted motion sensor specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are motion ranges consistent with sensor type?
2. Do accuracy specifications align with resolution?
3. Are electrical specifications reasonable for the package?
4. Do interface specifications match the application requirements?
5. Are environmental specifications consistent with package type?
6. Do timing specifications align with motion detection needs?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the motion sensor datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for motion detection
2. Suggest typical values for common motion sensor parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar motion sensor families
7. Identify potential accuracy and calibration considerations
8. Suggest optimal mounting and environmental protection
9. Analyze suitability for different motion detection applications
10. Provide calibration and compensation recommendations
11. Suggest noise reduction and filtering strategies
12. Analyze sensor fusion and integration capabilities

Return enhanced analysis with engineering recommendations.`
};
