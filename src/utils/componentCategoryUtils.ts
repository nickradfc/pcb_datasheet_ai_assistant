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
      console.warn('⚠️ LLM component detection failed, falling back to UNKNOWN category:', error);
      return ComponentCategory.UNKNOWN;
    }
  }


  /**
   * Get category-specific prompt to append to the main system prompt
   */
  static getCategorySpecificPrompt(category: ComponentCategory): string {
    return PROMPTS.CATEGORY_SPECIFIC[category] || '';
  }

}

export default ComponentCategoryUtils;
