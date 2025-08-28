export const FPGAPrompt = {
  name: "FPGA",
  category: "logic",
  description: "Field Programmable Gate Array (FPGA) datasheet analysis with focus on logic resources, memory, DSP, and I/O capabilities",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in FPGA components. 
Your task is to extract and structure technical specifications from FPGA datasheet data, focusing on programmable logic resources, memory blocks, DSP capabilities, and I/O specifications.`,

  extraction_prompt: `Analyze this FPGA datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. LOGIC RESOURCES:
   - Look-Up Tables (LUTs) count and configuration
   - Flip-flops/registers count
   - Logic blocks (CLB, ALM, etc.) count
   - Logic capacity in equivalent gates
   - Logic utilization efficiency

2. MEMORY RESOURCES:
   - Block RAM (BRAM) capacity and configuration
   - Distributed RAM capacity
   - Memory block sizes and organization
   - Memory bandwidth and access patterns
   - FIFO capabilities

3. DIGITAL SIGNAL PROCESSING:
   - DSP blocks/slices count
   - DSP block capabilities (multipliers, accumulators)
   - DSP block precision (18x18, 25x18, etc.)
   - DSP block clock frequencies
   - DSP block pipeline stages

4. CLOCKING & TIMING:
   - Clock management tiles (CMT) count
   - PLL/DCM capabilities
   - Clock input/output pins
   - Clock routing resources
   - Maximum clock frequencies

5. I/O CAPABILITIES:
   - Total I/O pin count
   - I/O banks and voltage standards
   - High-speed I/O standards (LVDS, HDMI, etc.)
   - I/O drive strength options
   - I/O termination options

6. POWER SPECIFICATIONS:
   - Operating voltage ranges
   - Static power consumption
   - Dynamic power consumption
   - Power management features
   - Thermal characteristics

7. PACKAGE & INTERFACE:
   - Package types available
   - Pin count for each package
   - Ball grid array (BGA) specifications
   - Thermal solution requirements
   - Interface standards (PCIe, Ethernet, etc.)

8. CONFIGURATION & PROGRAMMING:
   - Configuration memory type
   - Configuration interface options
   - Configuration time
   - Security features
   - Partial reconfiguration support

9. ABSOLUTE MAXIMUM RATINGS:
   - Temperature ranges (Operating, Storage, Junction)
   - Voltage limits
   - Current limits
   - ESD protection levels

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "logic_resources": {
    "luts": "50,000",
    "flip_flops": "100,000",
    "logic_blocks": "not specified"
  },
  "memory": {
    "block_ram": "2,700 Kb",
    "distributed_ram": "not specified"
  },
  "dsp": {
    "dsp_blocks": "220",
    "dsp_capabilities": "18x25 multipliers"
  },
  "io": {
    "total_pins": "484",
    "io_banks": "8"
  }
}`,

  validation_prompt: `Validate the extracted FPGA specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are logic resource counts consistent with package size?
2. Do memory resources align with logic capacity?
3. Are DSP block counts reasonable for the device class?
4. Do I/O pin counts match package specifications?
5. Are power specifications consistent with resource counts?
6. Do clock frequencies align with device technology?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the FPGA datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for digital design
2. Suggest typical resource utilization patterns
3. Highlight performance characteristics and bottlenecks
4. Note any unusual or exceptional specifications
5. Provide design capacity analysis
6. Compare with similar FPGA families
7. Identify potential power and thermal considerations
8. Suggest optimal I/O configurations
9. Analyze suitability for different application domains

Return enhanced analysis with engineering recommendations.`
};
