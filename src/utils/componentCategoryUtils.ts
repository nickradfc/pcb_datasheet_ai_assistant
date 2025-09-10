/**
 * Utility functions for identifying PCB component categories and generating category-specific prompts
 */

import { PROMPTS } from '../prompts';

export enum ComponentCategory {
  RESISTOR = 'RESISTOR',
  CAPACITOR = 'CAPACITOR',
  INDUCTOR = 'INDUCTOR',
  DIODE = 'DIODE',
  LED = 'LED',
  CONNECTOR = 'CONNECTOR',
  SWITCH = 'SWITCH',
  FET = 'FET',
  BJT = 'BJT',
  IC_POWER_REGULATOR = 'IC_POWER_REGULATOR',
  IC_BATTERY_CHARGER = 'IC_BATTERY_CHARGER',
  IC_MCU = 'IC_MCU',
  IC_RADIO_WIRELESS = 'IC_RADIO_WIRELESS',
  IC_GENERAL = 'IC_GENERAL',
  UNKNOWN = 'UNKNOWN'
}

export interface CategorySpecificPrompt {
  category: ComponentCategory;
  additionalPrompt: string;
}

export class ComponentCategoryUtils {
  
  /**
   * Identify the component category using LLM analysis
   */
  static async identifyComponentCategory(datasheetContent: string, openai: any): Promise<ComponentCategory> {
    try {
      const prompt = PROMPTS.COMPONENT_IDENTIFICATION.replace('{content}', datasheetContent.substring(0, 2000) + '...');

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: PROMPTS.COMPONENT_IDENTIFICATION_SYSTEM
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0,
        max_tokens: 50
      });

      const response = completion.choices[0]?.message?.content?.trim().toUpperCase();
      
      // Map response to enum
      const categoryMap: Record<string, ComponentCategory> = {
        'RESISTOR': ComponentCategory.RESISTOR,
        'CAPACITOR': ComponentCategory.CAPACITOR,
        'INDUCTOR': ComponentCategory.INDUCTOR,
        'DIODE': ComponentCategory.DIODE,
        'LED': ComponentCategory.LED,
        'CONNECTOR': ComponentCategory.CONNECTOR,
        'SWITCH': ComponentCategory.SWITCH,
        'FET': ComponentCategory.FET,
        'BJT': ComponentCategory.BJT,
        'IC_POWER_REGULATOR': ComponentCategory.IC_POWER_REGULATOR,
        'IC_BATTERY_CHARGER': ComponentCategory.IC_BATTERY_CHARGER,
        'IC_MCU': ComponentCategory.IC_MCU,
        'IC_RADIO_WIRELESS': ComponentCategory.IC_RADIO_WIRELESS,
        'IC_GENERAL': ComponentCategory.IC_GENERAL,
        'UNKNOWN': ComponentCategory.UNKNOWN
      };

      return categoryMap[response] || ComponentCategory.UNKNOWN;
    } catch (error) {
      console.warn('⚠️ LLM component detection failed, falling back to keyword matching:', error);
      // Fallback to keyword matching if LLM fails
      return this.identifyComponentCategoryFallback(datasheetContent);
    }
  }

  /**
   * Fallback component category identification using keyword matching
   */
  private static identifyComponentCategoryFallback(datasheetContent: string): ComponentCategory {
    const content = datasheetContent.toLowerCase();
    
    // Check for specific component types with priority order
    if (this.isResistor(content)) return ComponentCategory.RESISTOR;
    if (this.isCapacitor(content)) return ComponentCategory.CAPACITOR;
    if (this.isInductor(content)) return ComponentCategory.INDUCTOR;
    if (this.isLED(content)) return ComponentCategory.LED;
    if (this.isDiode(content)) return ComponentCategory.DIODE;
    if (this.isConnector(content)) return ComponentCategory.CONNECTOR;
    if (this.isSwitch(content)) return ComponentCategory.SWITCH;
    if (this.isFET(content)) return ComponentCategory.FET;
    if (this.isBJT(content)) return ComponentCategory.BJT;
    if (this.isPowerRegulator(content)) return ComponentCategory.IC_POWER_REGULATOR;
    if (this.isBatteryCharger(content)) return ComponentCategory.IC_BATTERY_CHARGER;
    if (this.isMCU(content)) return ComponentCategory.IC_MCU;
    if (this.isRadioWireless(content)) return ComponentCategory.IC_RADIO_WIRELESS;
    if (this.isGeneralIC(content)) return ComponentCategory.IC_GENERAL;
    
    return ComponentCategory.UNKNOWN;
  }

  /**
   * Get category-specific prompt to append to the main system prompt
   */
  static getCategorySpecificPrompt(category: ComponentCategory): string {
    return PROMPTS.CATEGORY_SPECIFIC[category] || '';
  }

  // Private helper methods for component identification

  private static isResistor(content: string): boolean {
    const resistorKeywords = [
      'resistor', 'resistance', 'ohm', 'kohm', 'mohm', 'potentiometer', 
      'rheostat', 'variable resistor', 'fixed resistor', 'power rating',
      'resistance value', 'resistor value'
    ];
    // More specific matching - must have resistor-specific terms
    const hasResistorTerms = content.includes('resistor') || content.includes('resistance') || 
                            content.includes('ohm') || content.includes('kohm') || 
                            content.includes('potentiometer') || content.includes('rheostat');
    return hasResistorTerms;
  }

  private static isCapacitor(content: string): boolean {
    const capacitorKeywords = [
      'capacitor', 'capacitance', 'farad', 'microfarad', 'nanofarad', 
      'picofarad', 'ceramic', 'electrolytic', 'tantalum', 'film capacitor',
      'esr', 'leakage current', 'voltage rating', 'temperature coefficient',
      'μf', 'nf', 'pf', 'uf'
    ];
    // More specific matching - must have capacitor-specific terms
    const hasCapacitorTerms = content.includes('capacitor') || content.includes('capacitance') || 
                             content.includes('farad') || content.includes('μf') || 
                             content.includes('ceramic') || content.includes('electrolytic') ||
                             content.includes('tantalum');
    return hasCapacitorTerms;
  }

  private static isInductor(content: string): boolean {
    const inductorKeywords = [
      'inductor', 'inductance', 'henry', 'millihenry', 'microhenry',
      'wire wound', 'iron core', 'ferrite core', 'ferrite bead',
      'dcr', 'saturation current', 'q factor', 'self resonant frequency'
    ];
    return inductorKeywords.some(keyword => content.includes(keyword));
  }

  private static isDiode(content: string): boolean {
    const diodeKeywords = [
      'diode', 'schottky', 'zener', 'tvs', 'scr', 'rectifier',
      'forward voltage', 'reverse voltage', 'leakage current',
      'switching diode', 'signal diode'
    ];
    return diodeKeywords.some(keyword => content.includes(keyword));
  }

  private static isLED(content: string): boolean {
    const ledKeywords = [
      'led', 'light emitting diode', 'rgb led', 'addressable led',
      'brightness', 'lumen', 'millicandela', 'viewing angle',
      'forward current', 'forward voltage', 'wavelength', 'color'
    ];
    return ledKeywords.some(keyword => content.includes(keyword));
  }

  private static isConnector(content: string): boolean {
    const connectorKeywords = [
      'connector', 'header', 'sma', 'barrel jack', 'usb connector',
      'pin header', 'socket', 'plug', 'receptacle', 'mating connector',
      'pin count', 'pin pitch', 'mounting type'
    ];
    return connectorKeywords.some(keyword => content.includes(keyword));
  }

  private static isSwitch(content: string): boolean {
    const switchKeywords = [
      'switch', 'spdt', 'dpdt', 'latching', 'rocker', 'slide switch',
      'push button', 'toggle switch', 'normally open', 'normally closed',
      'momentary', 'cycle life', 'actuator', 'contact rating',
      'switch type', 'switch configuration', 'switch position'
    ];
    // More specific matching - must have switch-specific terms
    // Use word boundaries to avoid matching "switch" within "switching"
    const hasSwitchTerms = /\bswitch\b/.test(content) || content.includes('spdt') || 
                          content.includes('dpdt') || content.includes('latching') ||
                          content.includes('rocker') || content.includes('push button') ||
                          content.includes('toggle switch') || content.includes('normally open') ||
                          content.includes('normally closed') || content.includes('momentary');
    return hasSwitchTerms;
  }

  private static isFET(content: string): boolean {
    const fetKeywords = [
      'fet', 'mosfet', 'field effect transistor', 'n-channel', 'p-channel',
      'gate source voltage', 'drain source voltage', 'gate charge',
      'enhancement mode', 'depletion mode'
    ];
    return fetKeywords.some(keyword => content.includes(keyword));
  }

  private static isBJT(content: string): boolean {
    const bjtKeywords = [
      'bjt', 'bipolar junction transistor', 'npn', 'pnp',
      'collector current', 'base current', 'emitter current',
      'current gain', 'hfe', 'beta'
    ];
    return bjtKeywords.some(keyword => content.includes(keyword));
  }

  private static isPowerRegulator(content: string): boolean {
    const powerRegKeywords = [
      'voltage regulator', 'ldo', 'buck converter', 'boost converter',
      'buck-boost', 'switching regulator', 'linear regulator',
      'power management', 'voltage reference', 'dropout voltage'
    ];
    // More specific matching - must have power regulator-specific terms
    const hasPowerRegTerms = content.includes('voltage regulator') || content.includes('ldo') || 
                            content.includes('buck converter') || content.includes('boost converter') ||
                            content.includes('switching regulator') || content.includes('linear regulator') ||
                            content.includes('power management') || content.includes('dropout voltage');
    return hasPowerRegTerms;
  }

  private static isBatteryCharger(content: string): boolean {
    const batteryChargerKeywords = [
      'battery charger', 'li-ion charger', 'lithium charger',
      'charging algorithm', 'charge controller', 'battery management',
      'charging current', 'charging voltage'
    ];
    return batteryChargerKeywords.some(keyword => content.includes(keyword));
  }

  private static isMCU(content: string): boolean {
    const mcuKeywords = [
      'microcontroller', 'mcu', 'microprocessor', 'arm cortex',
      'flash memory', 'ram', 'eeprom', 'gpio', 'uart', 'spi', 'i2c',
      'adc', 'dac', 'pwm', 'timer', 'interrupt'
    ];
    return mcuKeywords.some(keyword => content.includes(keyword));
  }

  private static isRadioWireless(content: string): boolean {
    const radioKeywords = [
      'radio', 'wireless', 'rf', 'bluetooth', 'wifi', 'zigbee',
      'modulation', 'transmit power', 'receive sensitivity',
      'antenna', 'rfid', 'lora', 'nb-iot'
    ];
    // More specific matching - must have radio/wireless-specific terms
    const hasRadioTerms = content.includes('radio') || content.includes('wireless') || 
                         content.includes('rf') || content.includes('bluetooth') || 
                         content.includes('wifi') || content.includes('zigbee') ||
                         content.includes('modulation') || content.includes('transmit power') ||
                         content.includes('receive sensitivity') || content.includes('antenna') ||
                         content.includes('rfid') || content.includes('lora');
    return hasRadioTerms;
  }

  private static isGeneralIC(content: string): boolean {
    const icKeywords = [
      'integrated circuit', 'ic', 'chip', 'semiconductor'
    ];
    // Only match if it's clearly an IC and not other component types
    // Use word boundaries to avoid matching "ic" within other words
    const hasICKeywords = /\bintegrated circuit\b/.test(content) || 
                         /\bic\b/.test(content) || 
                         /\bchip\b/.test(content) || 
                         /\bsemiconductor\b/.test(content);
    
    const isNotOtherComponent = !this.isResistor(content) && 
                               !this.isCapacitor(content) && 
                               !this.isInductor(content) && 
                               !this.isDiode(content) && 
                               !this.isLED(content) && 
                               !this.isConnector(content) && 
                               !this.isSwitch(content) && 
                               !this.isFET(content) && 
                               !this.isBJT(content) && 
                               !this.isPowerRegulator(content) && 
                               !this.isBatteryCharger(content) && 
                               !this.isMCU(content) && 
                               !this.isRadioWireless(content);
    
    return hasICKeywords && isNotOtherComponent;
  }
}

export default ComponentCategoryUtils;
