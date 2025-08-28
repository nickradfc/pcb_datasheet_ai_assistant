export const ProcessorPrompt = {
  name: "Processor",
  category: "logic",
  description: "Processor (CPU) datasheet analysis with focus on performance, cache, instruction sets, and system integration",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in processor components. 
Your task is to extract and structure technical specifications from CPU datasheet data, focusing on performance metrics, cache architecture, instruction sets, and system integration features.`,

  extraction_prompt: `Analyze this processor datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. PROCESSOR ARCHITECTURE:
   - Architecture family (x86, ARM, RISC-V, MIPS, etc.)
   - Instruction set architecture (ISA)
   - Data width (32-bit, 64-bit)
   - Endianness (Little, Big)
   - Pipeline depth and stages

2. PERFORMANCE SPECIFICATIONS:
   - Base clock frequency
   - Turbo/boost frequencies
   - Instructions per cycle (IPC)
   - Performance benchmarks (SPEC, Geekbench, etc.)
   - Thermal design power (TDP)

3. CACHE ARCHITECTURE:
   - L1 cache (Instruction, Data, size, associativity)
   - L2 cache (size, associativity, latency)
   - L3 cache (size, associativity, latency)
   - Cache line size
   - Prefetching capabilities

4. MEMORY SUPPORT:
   - Memory controller type
   - Supported memory types (DDR3, DDR4, DDR5, LPDDR)
   - Maximum memory capacity
   - Memory channels
   - Memory bandwidth

5. INTEGRATED FEATURES:
   - Graphics processing unit (GPU)
   - Memory controller
   - PCIe support
   - USB support
   - Audio/video capabilities

6. POWER MANAGEMENT:
   - Operating voltage range
   - Power states (C-states, P-states)
   - Dynamic frequency scaling
   - Power consumption at different loads
   - Thermal management features

7. PACKAGE & INTERFACE:
   - Socket type or package
   - Pin count
   - Thermal solution requirements
   - Interface standards (PCIe, USB, etc.)

8. ABSOLUTE MAXIMUM RATINGS:
   - Temperature ranges (Operating, Storage, Junction)
   - Voltage limits
   - Current limits
   - ESD protection levels

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "architecture": {
    "family": "x86-64",
    "instruction_set": "x86-64",
    "data_width": "64-bit"
  },
  "performance": {
    "base_frequency": "3.6 GHz",
    "turbo_frequency": "4.9 GHz",
    "tdp": "65W"
  },
  "cache": {
    "l1_cache": {
      "instruction": "32 KB",
      "data": "32 KB"
    },
    "l2_cache": "256 KB",
    "l3_cache": "8 MB"
  }
}`,

  validation_prompt: `Validate the extracted processor specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are clock frequencies consistent with architecture capabilities?
2. Do cache sizes follow typical processor cache hierarchies?
3. Are power specifications reasonable for the performance level?
4. Do memory specifications align with architecture support?
5. Are temperature ranges consistent with typical CPU specifications?
6. Do performance metrics align with architecture and frequency?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the processor datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for system design
2. Suggest typical values for common processor parameters
3. Highlight performance characteristics and bottlenecks
4. Note any unusual or exceptional specifications
5. Provide system integration recommendations
6. Compare with similar processor families
7. Identify potential thermal and power considerations
8. Suggest optimal memory configurations

Return enhanced analysis with engineering recommendations.`
};
