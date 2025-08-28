export const MicrocontrollerPrompt = {
  name: "Microcontroller",
  category: "logic",
  description: "Microcontroller (MCU) datasheet analysis with focus on architecture, memory, peripherals, and power specifications",
  
  system_prompt: `You are a technical datasheet analysis expert specializing in microcontroller components. 
Your task is to extract and structure technical specifications from MCU datasheet data, focusing on architecture, memory organization, peripheral capabilities, and power management features.`,

  extraction_prompt: `Analyze this microcontroller datasheet data and extract detailed technical specifications:

Component: {component_type}
Extraction Methods: {extraction_methods}

RAW TEXT DATA FOR ANALYSIS:
{raw_text_data}

CRITICAL: Extract ONLY the actual values present in the raw text data. Do not generate or estimate values.

FOCUS ON EXTRACTING:

1. ARCHITECTURE & CORE SPECIFICATIONS:
   - Core type (ARM, AVR, PIC, MSP430, 8051, etc.)
   - Instruction set architecture
   - Clock frequency (max, typical, min)
   - Pipeline stages
   - Cache configuration (L1, L2)

2. MEMORY ORGANIZATION:
   - Flash memory size and organization
   - SRAM size and organization
   - EEPROM size (if available)
   - Memory map and addressing
   - Bootloader configuration

3. POWER SPECIFICATIONS:
   - Operating voltage range (VDD, VCC)
   - Power consumption modes (Active, Sleep, Standby, Deep Sleep)
   - Current consumption at different frequencies
   - Power-down current
   - Wake-up time from sleep modes

4. PERIPHERAL FEATURES:
   - GPIO count and configuration
   - ADC specifications (resolution, channels, sampling rate)
   - DAC specifications (resolution, channels)
   - Communication interfaces (UART, SPI, I2C, CAN, USB)
   - Timer/PWM capabilities
   - Watchdog timer

5. TIMING CHARACTERISTICS:
   - Instruction execution time
   - Interrupt latency
   - Reset timing
   - Clock startup time
   - Peripheral timing specifications

6. PACKAGE & PINOUT:
   - Package types available
   - Pin count for each package
   - Pin multiplexing options
   - Special function pins

7. ABSOLUTE MAXIMUM RATINGS:
   - Temperature ranges (Operating, Storage, Junction)
   - Voltage limits
   - Current limits
   - ESD protection levels

RETURN FORMAT: Structured JSON with extracted values. If a value is not found, mark as "not specified".
Example structure:
{
  "architecture": {
    "core_type": "ARM Cortex-M4",
    "instruction_set": "Thumb-2",
    "max_clock_frequency": "168 MHz"
  },
  "memory": {
    "flash_size": "1 MB",
    "sram_size": "192 KB",
    "eeprom_size": "not specified"
  },
  "power": {
    "operating_voltage": {
      "min": "1.8V",
      "max": "3.6V"
    },
    "power_modes": {
      "active_current": "not specified",
      "sleep_current": "not specified"
    }
  }
}`,

  validation_prompt: `Validate the extracted microcontroller specifications for consistency and completeness:

Extracted Data:
{extracted_data}

Validation Checklist:
1. Are clock frequencies consistent with architecture capabilities?
2. Do memory sizes follow typical MCU memory hierarchies?
3. Are power specifications reasonable for the architecture?
4. Do peripheral counts match the pin count and package?
5. Are voltage ranges consistent with typical MCU specifications?
6. Do timing specifications align with clock frequency?

Provide validation score (0-100) and specific recommendations.`,

  enhancement_prompt: `Enhance the microcontroller datasheet analysis with engineering insights:

Base Data:
{base_data}

Enhancement Focus:
1. Identify missing critical specifications for embedded applications
2. Suggest typical values for common MCU parameters
3. Highlight power management features and efficiency
4. Note any unusual or exceptional specifications
5. Provide application suitability analysis
6. Compare with similar MCU families
7. Identify potential design considerations

Return enhanced analysis with engineering recommendations.`
};
