import { EEPROMPrompt } from './memory/eeprom';
import { GeneralMemoryPrompt } from './memory/general';

// Logic component prompts
import { MicrocontrollerPrompt } from './logic/microcontroller';
import { ProcessorPrompt } from './logic/processor';
import { FPGAPrompt } from './logic/fpga';
import { GenericLogicPrompt } from './logic/generic';

// Analog component prompts
import { OperationalAmplifierPrompt } from './analog/operational_amplifier';
import { ADCPrompt } from './analog/adc';
import { DACPrompt } from './analog/dac';
import { ComparatorPrompt } from './analog/comparator';
import { GenericAnalogPrompt } from './analog/generic';

// Power component prompts
import { VoltageRegulatorPrompt } from './power/voltage_regulator';
import { DCDCConverterPrompt } from './power/dcdc_converter';
import { LDOPrompt } from './power/ldo';
import { PowerManagementPrompt } from './power/power_management';
import { GenericPowerPrompt } from './power/generic';

// Sensor component prompts
import { TemperatureSensorPrompt } from './sensor/temperature_sensor';
import { PressureSensorPrompt } from './sensor/pressure_sensor';
import { MotionSensorPrompt } from './sensor/motion_sensor';
import { EnvironmentalSensorPrompt } from './sensor/environmental_sensor';
import { GenericSensorPrompt } from './sensor/generic';

// Passive component prompts
import { ResistorPrompt } from './passive/resistor';
import { CapacitorPrompt } from './passive/capacitor';
import { InductorPrompt } from './passive/inductor';
import { CrystalPrompt } from './passive/crystal';
import { GenericPassivePrompt } from './passive/generic';

export interface ComponentPrompt {
  name: string;
  category: string;
  description: string;
  system_prompt: string;
  extraction_prompt: string;
  validation_prompt: string;
  enhancement_prompt: string;
}

export interface PromptManager {
  getPrompt(componentType: string, componentCategory: string): ComponentPrompt;
  getAvailablePrompts(): ComponentPrompt[];
  getPromptByCategory(category: string): ComponentPrompt[];
}

export class PromptManagerImpl implements PromptManager {
  private prompts: Map<string, ComponentPrompt> = new Map();
  
  constructor() {
    // Register all available prompts
    // Memory components
    this.registerPrompt(EEPROMPrompt);
    this.registerPrompt(GeneralMemoryPrompt);
    
    // Logic components
    this.registerPrompt(MicrocontrollerPrompt);
    this.registerPrompt(ProcessorPrompt);
    this.registerPrompt(FPGAPrompt);
    this.registerPrompt(GenericLogicPrompt);
    
    // Analog components
    this.registerPrompt(OperationalAmplifierPrompt);
    this.registerPrompt(ADCPrompt);
    this.registerPrompt(DACPrompt);
    this.registerPrompt(ComparatorPrompt);
    this.registerPrompt(GenericAnalogPrompt);
    
    // Power components
    this.registerPrompt(VoltageRegulatorPrompt);
    this.registerPrompt(DCDCConverterPrompt);
    this.registerPrompt(LDOPrompt);
    this.registerPrompt(PowerManagementPrompt);
    this.registerPrompt(GenericPowerPrompt);
    
    // Sensor components
    this.registerPrompt(TemperatureSensorPrompt);
    this.registerPrompt(PressureSensorPrompt);
    this.registerPrompt(MotionSensorPrompt);
    this.registerPrompt(EnvironmentalSensorPrompt);
    this.registerPrompt(GenericSensorPrompt);
    
    // Passive components
    this.registerPrompt(ResistorPrompt);
    this.registerPrompt(CapacitorPrompt);
    this.registerPrompt(InductorPrompt);
    this.registerPrompt(CrystalPrompt);
    this.registerPrompt(GenericPassivePrompt);
  }
  
  private registerPrompt(prompt: ComponentPrompt): void {
    const key = `${prompt.category}:${prompt.name}`.toLowerCase();
    this.prompts.set(key, prompt);
  }
  
  getPrompt(componentType: string, componentCategory: string): ComponentPrompt {
    // Try to find exact match first
    const exactKey = `${componentCategory}:${componentType}`.toLowerCase();
    if (this.prompts.has(exactKey)) {
      return this.prompts.get(exactKey)!;
    }
    
    // Try category match
    const categoryKey = `${componentCategory}:general`.toLowerCase();
    if (this.prompts.has(categoryKey)) {
      return this.prompts.get(categoryKey)!;
    }
    
    // Fallback to general memory if no match found
    return GeneralMemoryPrompt;
  }
  
  getAvailablePrompts(): ComponentPrompt[] {
    return Array.from(this.prompts.values());
  }
  
  getPromptByCategory(category: string): ComponentPrompt[] {
    return Array.from(this.prompts.values()).filter(p => p.category === category);
  }
}

// Export singleton instance
export const promptManager = new PromptManagerImpl();

// Export individual prompts for direct use
export { 
  EEPROMPrompt, 
  GeneralMemoryPrompt,
  MicrocontrollerPrompt,
  ProcessorPrompt,
  FPGAPrompt,
  GenericLogicPrompt,
  OperationalAmplifierPrompt,
  ADCPrompt,
  DACPrompt,
  ComparatorPrompt,
  GenericAnalogPrompt,
  VoltageRegulatorPrompt,
  DCDCConverterPrompt,
  LDOPrompt,
  PowerManagementPrompt,
  GenericPowerPrompt,
  TemperatureSensorPrompt,
  PressureSensorPrompt,
  MotionSensorPrompt,
  EnvironmentalSensorPrompt,
  GenericSensorPrompt,
  ResistorPrompt,
  CapacitorPrompt,
  InductorPrompt,
  CrystalPrompt,
  GenericPassivePrompt
};
