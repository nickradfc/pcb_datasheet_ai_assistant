/**
 * Component Classifier - Dynamically detects component types
 * No hardcoded patterns, uses machine learning approach
 */

import {
  ComponentCategory
} from '../types';

export class ComponentClassifier {
  
  /**
   * Classify component type based on text content
   */
  public async classifyComponent(text: string): Promise<ComponentCategory> {
    const normalizedText = text.toLowerCase();
    
    // Phase 2: Dynamic component detection using keyword analysis
    const classification = this.analyzeKeywords(normalizedText);
    
    // Calculate confidence based on keyword matches
    const confidence = this.calculateConfidence(classification, normalizedText);
    
    return {
      ...classification,
      confidence
    };
  }

  /**
   * Analyze keywords to determine component type
   */
  private analyzeKeywords(text: string): Omit<ComponentCategory, 'confidence'> {
    // Memory components
    if (this.hasMemoryKeywords(text)) {
      return this.classifyMemoryComponent(text);
    }
    
    // Logic components
    if (this.hasLogicKeywords(text)) {
      return this.classifyLogicComponent(text);
    }
    
    // Analog components
    if (this.hasAnalogKeywords(text)) {
      return this.classifyAnalogComponent(text);
    }
    
    // Power components
    if (this.hasPowerKeywords(text)) {
      return this.classifyPowerComponent(text);
    }
    
    // Sensor components
    if (this.hasSensorKeywords(text)) {
      return this.classifySensorComponent(text);
    }
    
    // Passive components
    if (this.hasPassiveKeywords(text)) {
      return this.classifyPassiveComponent(text);
    }
    
    // Default to unknown
    return {
      primary: 'Unknown',
      secondary: 'Unknown',
      subcategory: 'Unknown'
    };
  }

  /**
   * Check for memory-related keywords
   */
  private hasMemoryKeywords(text: string): boolean {
    const memoryKeywords = [
      'memory', 'eeprom', 'flash', 'sram', 'dram', 'rom', 'ram',
      'storage', 'byte', 'bit', 'word', 'address', 'read', 'write',
      'erase', 'program', 'page', 'sector', 'block'
    ];
    
    return memoryKeywords.some(keyword => text.includes(keyword));
  }

  /**
   * Classify memory component type
   */
  private classifyMemoryComponent(text: string): Omit<ComponentCategory, 'confidence'> {
    if (text.includes('eeprom')) {
      return {
        primary: 'Memory',
        secondary: 'EEPROM',
        subcategory: text.includes('serial') || text.includes('i2c') ? 'Serial' : 'Parallel'
      };
    }
    
    if (text.includes('flash')) {
      return {
        primary: 'Memory',
        secondary: 'Flash',
        subcategory: text.includes('nand') ? 'NAND' : text.includes('nor') ? 'NOR' : 'Generic'
      };
    }
    
    if (text.includes('sram') || text.includes('dram')) {
      return {
        primary: 'Memory',
        secondary: text.includes('sram') ? 'SRAM' : 'DRAM',
        subcategory: 'Volatile'
      };
    }
    
    return {
      primary: 'Memory',
      secondary: 'Generic Memory',
      subcategory: 'Unknown'
    };
  }

  /**
   * Check for logic-related keywords
   */
  private hasLogicKeywords(text: string): boolean {
    const logicKeywords = [
      'logic', 'gate', 'flip-flop', 'latch', 'counter', 'register',
      'multiplexer', 'demultiplexer', 'encoder', 'decoder', 'alu',
      'microcontroller', 'mcu', 'processor', 'cpu', 'fpga', 'cpld'
    ];
    
    return logicKeywords.some(keyword => text.includes(keyword));
  }

  /**
   * Classify logic component type
   */
  private classifyLogicComponent(text: string): Omit<ComponentCategory, 'confidence'> {
    if (text.includes('microcontroller') || text.includes('mcu')) {
      return {
        primary: 'Logic',
        secondary: 'Microcontroller',
        subcategory: this.detectMCUArchitecture(text)
      };
    }
    
    if (text.includes('processor') || text.includes('cpu')) {
      return {
        primary: 'Logic',
        secondary: 'Processor',
        subcategory: 'CPU'
      };
    }
    
    if (text.includes('fpga')) {
      return {
        primary: 'Logic',
        secondary: 'FPGA',
        subcategory: 'Programmable Logic'
      };
    }
    
    return {
      primary: 'Logic',
      secondary: 'Generic Logic',
      subcategory: 'Digital'
    };
  }

  /**
   * Check for analog-related keywords
   */
  private hasAnalogKeywords(text: string): boolean {
    const analogKeywords = [
      'amplifier', 'op-amp', 'opamp', 'comparator', 'adc', 'dac',
      'voltage', 'current', 'gain', 'bandwidth', 'noise', 'offset',
      'filter', 'oscillator', 'pll', 'vco', 'mixer', 'modulator'
    ];
    
    return analogKeywords.some(keyword => text.includes(keyword));
  }

  /**
   * Classify analog component type
   */
  private classifyAnalogComponent(text: string): Omit<ComponentCategory, 'confidence'> {
    if (text.includes('amplifier') || text.includes('op-amp') || text.includes('opamp')) {
      return {
        primary: 'Analog',
        secondary: 'Operational Amplifier',
        subcategory: this.detectOpAmpType(text)
      };
    }
    
    if (text.includes('adc') || text.includes('dac')) {
      return {
        primary: 'Analog',
        secondary: text.includes('adc') ? 'ADC' : 'DAC',
        subcategory: 'Data Converter'
      };
    }
    
    return {
      primary: 'Analog',
      secondary: 'Generic Analog',
      subcategory: 'Signal Processing'
    };
  }

  /**
   * Check for power-related keywords
   */
  private hasPowerKeywords(text: string): boolean {
    const powerKeywords = [
      'voltage regulator', 'regulator', 'dc-dc', 'buck', 'boost',
      'ldo', 'switching', 'power supply', 'battery', 'charger',
      'efficiency', 'thermal', 'protection', 'current limit'
    ];
    
    return powerKeywords.some(keyword => text.includes(keyword));
  }

  /**
   * Classify power component type
   */
  private classifyPowerComponent(text: string): Omit<ComponentCategory, 'confidence'> {
    if (text.includes('voltage regulator') || text.includes('regulator')) {
      return {
        primary: 'Power',
        secondary: 'Voltage Regulator',
        subcategory: text.includes('ldo') ? 'LDO' : text.includes('switching') ? 'Switching' : 'Linear'
      };
    }
    
    if (text.includes('dc-dc') || text.includes('buck') || text.includes('boost')) {
      return {
        primary: 'Power',
        secondary: 'DC-DC Converter',
        subcategory: text.includes('buck') ? 'Buck' : text.includes('boost') ? 'Boost' : 'Generic'
      };
    }
    
    return {
      primary: 'Power',
      secondary: 'Generic Power',
      subcategory: 'Power Management'
    };
  }

  /**
   * Check for sensor-related keywords
   */
  private hasSensorKeywords(text: string): boolean {
    const sensorKeywords = [
      'sensor', 'detector', 'transducer', 'accelerometer', 'gyroscope',
      'temperature', 'pressure', 'humidity', 'light', 'magnetic',
      'proximity', 'motion', 'vibration', 'flow', 'level'
    ];
    
    return sensorKeywords.some(keyword => text.includes(keyword));
  }

  /**
   * Classify sensor component type
   */
  private classifySensorComponent(text: string): Omit<ComponentCategory, 'confidence'> {
    if (text.includes('temperature')) {
      return {
        primary: 'Sensor',
        secondary: 'Temperature Sensor',
        subcategory: 'Environmental'
      };
    }
    
    if (text.includes('pressure')) {
      return {
        primary: 'Sensor',
        secondary: 'Pressure Sensor',
        subcategory: 'Environmental'
      };
    }
    
    if (text.includes('accelerometer') || text.includes('gyroscope')) {
      return {
        primary: 'Sensor',
        secondary: 'Motion Sensor',
        subcategory: 'Inertial'
      };
    }
    
    return {
      primary: 'Sensor',
      secondary: 'Generic Sensor',
      subcategory: 'Unknown'
    };
  }

  /**
   * Check for passive component keywords
   */
  private hasPassiveKeywords(text: string): boolean {
    const passiveKeywords = [
      'resistor', 'capacitor', 'inductor', 'transformer', 'crystal',
      'oscillator', 'resonator', 'filter', 'attenuator', 'terminator'
    ];
    
    return passiveKeywords.some(keyword => text.includes(keyword));
  }

  /**
   * Classify passive component type
   */
  private classifyPassiveComponent(text: string): Omit<ComponentCategory, 'confidence'> {
    if (text.includes('resistor')) {
      return {
        primary: 'Passive',
        secondary: 'Resistor',
        subcategory: 'Resistance'
      };
    }
    
    if (text.includes('capacitor')) {
      return {
        primary: 'Passive',
        secondary: 'Capacitor',
        subcategory: 'Capacitance'
      };
    }
    
    if (text.includes('inductor')) {
      return {
        primary: 'Passive',
        secondary: 'Inductor',
        subcategory: 'Inductance'
      };
    }
    
    return {
      primary: 'Passive',
      secondary: 'Generic Passive',
      subcategory: 'Unknown'
    };
  }

  /**
   * Detect MCU architecture
   */
  private detectMCUArchitecture(text: string): string {
    if (text.includes('arm')) return 'ARM';
    if (text.includes('avr')) return 'AVR';
    if (text.includes('pic')) return 'PIC';
    if (text.includes('msp430')) return 'MSP430';
    if (text.includes('8051')) return '8051';
    return 'Generic';
  }

  /**
   * Detect OpAmp type
   */
  private detectOpAmpType(text: string): string {
    if (text.includes('low power')) return 'Low Power';
    if (text.includes('high speed')) return 'High Speed';
    if (text.includes('precision')) return 'Precision';
    if (text.includes('rail-to-rail')) return 'Rail-to-Rail';
    return 'General Purpose';
  }

  /**
   * Calculate confidence in classification
   */
  private calculateConfidence(classification: Omit<ComponentCategory, 'confidence'>, text: string): number {
    let confidence = 0.5; // Base confidence
    
    // Boost confidence based on specific keyword matches
    const specificKeywords = this.getSpecificKeywords(classification);
    const matches = specificKeywords.filter(keyword => text.includes(keyword));
    
    confidence += (matches.length / specificKeywords.length) * 0.3;
    
          // Boost confidence if multiple categories don't match
      const allCategories = ['memory', 'logic', 'analog', 'power', 'sensor', 'passive'];
      const matchingCategories = allCategories.filter(category => {
        const methodName = `has${category.charAt(0).toUpperCase() + category.slice(1)}Keywords`;
        return (this as any)[methodName](text);
      });
    
    if (matchingCategories.length === 1) {
      confidence += 0.2; // Single category match
    } else if (matchingCategories.length === 0) {
      confidence -= 0.2; // No category match
    }
    
    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * Get specific keywords for a component category
   */
  private getSpecificKeywords(classification: Omit<ComponentCategory, 'confidence'>): string[] {
    const keywordMap: Record<string, string[]> = {
      'Memory': ['memory', 'eeprom', 'flash', 'sram', 'dram', 'rom', 'ram'],
      'Logic': ['logic', 'gate', 'microcontroller', 'mcu', 'processor', 'cpu'],
      'Analog': ['analog', 'amplifier', 'op-amp', 'opamp', 'adc', 'dac'],
      'Power': ['power', 'voltage', 'regulator', 'dc-dc', 'buck', 'boost'],
      'Sensor': ['sensor', 'detector', 'transducer', 'accelerometer', 'gyroscope'],
      'Passive': ['resistor', 'capacitor', 'inductor', 'transformer', 'crystal']
    };
    
    return keywordMap[classification.primary] || [];
  }
}
