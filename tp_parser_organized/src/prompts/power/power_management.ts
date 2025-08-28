export const PowerManagementPrompt = {
  name: "Power Management",
  category: "power",
  description: "Power Management IC datasheet analysis with focus on multi-channel regulators, sequencing, monitoring, and system-level power features",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in power management IC components. 
Your task is to extract and structure technical specifications from power management datasheet data, focusing on multi-channel capabilities, sequencing, monitoring, and system-level power management features.`,

  extraction_prompt: `Analyze this power management IC datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. MULTI-CHANNEL SPECIFICATIONS:
   - Number of regulator channels
   - Channel configurations (buck, boost, LDO, etc.)
   - Independent vs. dependent channel operation
   - Channel sequencing capabilities
   - Channel enable/disable control

2. VOLTAGE SPECIFICATIONS:
   - Input voltage range (VIN)
   - Output voltage ranges for each channel
   - Output voltage accuracy
   - Line and load regulation
   - Output voltage adjustability
   - Voltage tracking capabilities

3. CURRENT SPECIFICATIONS:
   - Output current capacity per channel
   - Total power capability
   - Current sharing between channels
   - Current limiting and protection
   - Dynamic current scaling

4. SEQUENCING & TIMING:
   - Power-up sequence timing
   - Power-down sequence timing
   - Soft-start timing per channel
   - Enable/disable timing
   - Fault recovery timing
   - Synchronization capabilities

5. MONITORING & PROTECTION:
   - Voltage monitoring per channel
   - Current monitoring capabilities
   - Temperature monitoring
   - Overvoltage protection (OVP)
   - Overcurrent protection (OCP)
   - Overtemperature protection (OTP)
   - Undervoltage lockout (UVLO)

6. COMMUNICATION & CONTROL:
   - Interface type (I2C, SPI, PMBus, etc.)
   - Register map and configuration
   - Real-time status monitoring
   - Fault reporting and handling
   - Configuration storage
   - Address configuration

7. EFFICIENCY & PERFORMANCE:
   - Efficiency per channel
   - Efficiency vs. load curves
   - Power dissipation
   - Thermal management
   - Power modes (active, standby, sleep)
   - Dynamic power management

8. ELECTRICAL CHARACTERISTICS:
   - Input/output capacitance requirements
   - External component requirements
   - Compensation requirements
   - Filtering recommendations
   - EMI/EMC considerations

9. TEMPERATURE & ENVIRONMENTAL:
   - Operating temperature range
   - Storage temperature range
   - Thermal resistance
   - Power derating curves
   - Environmental protection

10. PACKAGE & INTERFACE:
    - Package types available
    - Pin count and configuration
    - Pin assignments and functions
    - Thermal pad specifications
    - PCB layout considerations

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "channels": {
    "count": "4",
    "configurations": ["Buck", "Buck", "LDO", "LDO"],
    "sequencing": "Yes"
  },
  "voltage": {
    "input_range": {
      "min": "4.5V",
      "max": "18V"
    },
    "output_ranges": {
      "channel1": "0.8V to 3.3V",
      "channel2": "0.8V to 3.3V"
    }
  },
  "monitoring": {
    "voltage_monitoring": "Yes",
    "current_monitoring": "not specified",
    "interface": "I2C"
  }
}`,

  validation_prompt: `Validate the extracted power management specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are channel configurations consistent with package capabilities?
2. Do voltage specifications align with application requirements?
3. Are current specifications reasonable for the package type?
4. Do sequencing specifications provide adequate control?
5. Are monitoring capabilities sufficient for system requirements?
6. Do protection features provide adequate safety?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the power management datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for system design
2. Suggest typical values for common power management parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar power management families
7. Identify potential thermal and efficiency considerations
8. Suggest optimal external component configurations
9. Analyze suitability for different system power requirements
10. Provide PCB layout and thermal management recommendations
11. Suggest system integration strategies
12. Analyze power sequencing and monitoring capabilities

Return enhanced analysis with engineering recommendations.`
};
