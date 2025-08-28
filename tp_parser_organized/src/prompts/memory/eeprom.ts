export const EEPROMPrompt = {
  name: "EEPROM",
  category: "memory",
  description: "EEPROM (Electrically Erasable Programmable Read-Only Memory) datasheet analysis",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in EEPROM components. 
Your task is to extract and structure technical specifications from datasheet data, focusing on accuracy and completeness.`,

  extraction_prompt: `Analyze this EEPROM datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. DC CHARACTERISTICS TABLE:
   - Supply Current ICC1: Look for values at different VCC levels (1.8V, 3.6V)
   - Supply Current ICC2: Look for values at different VCC levels (1.8V, 3.6V)
   - Standby Current ISB: Look for values at different VCC levels (1.8V, 3.6V)
   - Test conditions: Read frequency (400 kHz), Write frequency (1 MHz), VCC levels

2. ABSOLUTE MAXIMUM RATINGS:
   - Temperature ranges: Operating, Storage, Junction
   - Voltage limits: VCC max, Input voltage max
   - Current limits: Output current, ESD protection

3. TIMING SPECIFICATIONS:
   - Write cycle time (tWR)
   - Setup and hold times
   - Clock frequencies (I²C speeds)
   - Rise/fall times

4. PACKAGE INFORMATION:
   - Pin counts for different packages
   - Package types (PDIP, SOIC, SOT, TSSOP, UDFN, VFBGA)

5. OPERATING CONDITIONS:
   - VCC operating range
   - Temperature operating range
   - I²C compatibility levels

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "dc_characteristics": {
    "supply_current": {
      "ICC1": {
        "1.8V": "0.08-0.3mA",
        "3.6V": "not specified"
      },
      "ICC2": {
        "1.8V": "not specified", 
        "3.6V": "0.2-1.0mA"
      },
      "ISB": {
        "1.8V": "0.08-0.4μA",
        "3.6V": "0.1-0.8μA"
      }
    },
    "test_conditions": {
      "read_frequency": "400 kHz",
      "write_frequency": "1 MHz"
    }
  }
}`,

  validation_prompt: `Validate the extracted EEPROM specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are ICC1, ICC2, ISB values consistent across VCC levels?
2. Do timing specifications align with I²C standards?
3. Are package pin counts logical for memory components?
4. Do voltage ranges match typical EEPROM specifications?
5. Are temperature ranges reasonable for industrial applications?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the EEPROM datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications
2. Suggest typical values for common EEPROM parameters
3. Highlight potential application considerations
4. Note any unusual or exceptional specifications
5. Provide reliability and endurance insights

Return enhanced analysis with engineering recommendations.`
};
