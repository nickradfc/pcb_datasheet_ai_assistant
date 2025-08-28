export const GenericLogicPrompt = {
  name: "Generic Logic",
  category: "logic",
  description: "Generic digital logic component datasheet analysis for gates, flip-flops, counters, and other combinational/sequential logic",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in digital logic components. 
Your task is to extract and structure technical specifications from logic component datasheet data, focusing on timing, electrical characteristics, and logic functionality.`,

  extraction_prompt: `Analyze this digital logic component datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. LOGIC FUNCTIONALITY:
   - Logic family (TTL, CMOS, ECL, etc.)
   - Logic function (AND, OR, NOT, NAND, NOR, XOR, etc.)
   - Number of inputs and outputs
   - Logic levels (high/low voltage thresholds)
   - Inverting/non-inverting behavior

2. ELECTRICAL CHARACTERISTICS:
   - Supply voltage range (VCC, VDD)
   - Input voltage levels (VIH, VIL)
   - Output voltage levels (VOH, VOL)
   - Input/output current specifications
   - Power consumption (static and dynamic)

3. TIMING SPECIFICATIONS:
   - Propagation delay (tPLH, tPHL)
   - Rise and fall times (tR, tF)
   - Setup and hold times (tSU, tH)
   - Clock frequency limits
   - Minimum pulse width requirements

4. SWITCHING CHARACTERISTICS:
   - Fan-out capability
   - Load capacitance limits
   - Switching speed
   - Power dissipation during switching
   - Noise immunity characteristics

5. PACKAGE & PINOUT:
   - Package types available
   - Pin count and configuration
   - Pin assignments and functions
   - Special function pins (enable, clear, preset)

6. ABSOLUTE MAXIMUM RATINGS:
   - Temperature ranges (Operating, Storage, Junction)
   - Voltage limits
   - Current limits
   - ESD protection levels
   - Power dissipation limits

7. LOGIC FAMILY SPECIFIC:
   - TTL: Input/output current, fan-out, noise margins
   - CMOS: Input capacitance, leakage current, power supply rejection
   - ECL: Differential signaling, termination requirements
   - LVCMOS: Low voltage operation, I/O standards

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "logic_function": {
    "family": "CMOS",
    "function": "NAND",
    "inputs": "2",
    "outputs": "1"
  },
  "electrical": {
    "supply_voltage": {
      "min": "2.0V",
      "max": "5.5V"
    },
    "input_voltage": {
      "vih": "2.0V",
      "vil": "0.8V"
    }
  },
  "timing": {
    "propagation_delay": "not specified",
    "rise_time": "not specified"
  }
}`,

  validation_prompt: `Validate the extracted logic component specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are voltage levels consistent with the logic family?
2. Do timing specifications align with the logic family?
3. Are current specifications reasonable for the package type?
4. Do input/output specifications match logic function?
5. Are temperature ranges consistent with the logic family?
6. Do power specifications align with voltage and current ratings?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the logic component datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for digital design
2. Suggest typical values for common logic parameters
3. Highlight performance characteristics and limitations
4. Note any unusual or exceptional specifications
5. Provide fan-out and loading recommendations
6. Compare with similar logic families
7. Identify potential noise and interference considerations
8. Suggest optimal power supply and decoupling
9. Analyze suitability for different speed and power applications

Return enhanced analysis with engineering recommendations.`
};
