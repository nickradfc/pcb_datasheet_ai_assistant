export const GenericPowerPrompt = {
  name: "Generic Power",
  category: "power",
  description: "Generic power component datasheet analysis for battery chargers, power switches, and other power management components",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in power components. 
Your task is to extract and structure technical specifications from power component datasheet data, focusing on power handling, efficiency, protection, and application considerations.`,

  extraction_prompt: `Analyze this power component datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. POWER SPECIFICATIONS:
   - Power handling capacity
   - Input/output power ratings
   - Efficiency specifications
   - Power dissipation
   - Thermal characteristics
   - Power derating curves

2. VOLTAGE & CURRENT:
   - Input voltage ranges
   - Output voltage specifications
   - Current ratings and limits
   - Voltage/current regulation
   - Protection thresholds
   - Operating ranges

3. PERFORMANCE CHARACTERISTICS:
   - Response time
   - Switching speed
   - Frequency characteristics
   - Accuracy and precision
   - Stability specifications
   - Dynamic performance

4. PROTECTION FEATURES:
   - Overvoltage protection
   - Overcurrent protection
   - Overtemperature protection
   - Short circuit protection
   - Reverse polarity protection
   - Fault detection and handling

5. CONTROL & INTERFACE:
   - Control signal requirements
   - Interface specifications
   - Communication protocols
   - Configuration options
   - Status monitoring
   - Fault reporting

6. ELECTRICAL CHARACTERISTICS:
   - Input/output impedance
   - Capacitance requirements
   - Inductance specifications
   - Filtering requirements
   - EMI/EMC considerations
   - Noise characteristics

7. TIMING & SEQUENCING:
   - Startup timing
   - Shutdown timing
   - Response delays
   - Sequencing requirements
   - Synchronization
   - Timing diagrams

8. TEMPERATURE & ENVIRONMENTAL:
   - Operating temperature range
   - Storage temperature range
   - Temperature coefficients
   - Environmental protection
   - Reliability data
   - Aging characteristics

9. PACKAGE & MOUNTING:
   - Package types available
   - Pin count and configuration
   - Pin assignments and functions
   - Thermal considerations
   - Mounting requirements
   - PCB layout guidelines

10. ABSOLUTE MAXIMUM RATINGS:
    - Maximum voltages
    - Maximum currents
    - Maximum power dissipation
    - Maximum temperature
    - ESD protection levels
    - Environmental limits

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "power": {
    "handling_capacity": "100W",
    "efficiency": "95%",
    "power_dissipation": "not specified"
  },
  "voltage": {
    "input_range": "12V to 48V",
    "output_voltage": "5V",
    "regulation": "±2%"
  },
  "protection": {
    "overvoltage": "Yes",
    "overcurrent": "Yes",
    "overtemperature": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted power component specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are power specifications consistent with package capabilities?
2. Do voltage/current specifications align with power ratings?
3. Are protection features appropriate for the application?
4. Do timing specifications align with control requirements?
5. Are environmental specifications consistent with package type?
6. Do electrical characteristics match application needs?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the power component datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for power design
2. Suggest typical values for common power parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar power component families
7. Identify potential thermal and efficiency considerations
8. Suggest optimal external component configurations
9. Analyze suitability for different power applications
10. Provide PCB layout and thermal management recommendations
11. Suggest system integration strategies
12. Analyze protection and monitoring capabilities

Return enhanced analysis with engineering recommendations.`
};
