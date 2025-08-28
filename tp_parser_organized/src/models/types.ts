/**
 * Universal Parser Types for Technical Datasheets
 * Supports dynamic parameter detection and component classification
 */

export interface ParserConfig {
  resultsDir: string;
  openaiApiKey?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface ExtractionResult {
  metadata?: any;
  pages: PageContent[];
  tables: TableData[];
  text_blocks: TextBlock[];
  error?: string;
}

export interface MergedResults {
  extraction_timestamp: string;
  pdf_path: string;
  merged_content: {
    tables: TableData[];
    text_blocks: TextBlock[];
    headers: string[];
  };
  technical_data: UniversalTechnicalData;
  extraction_methods: string[];
  method_results: Record<string, ExtractionResult>;
  validation: ValidationResult;
}

export interface ValidationResult {
  validation_timestamp: string;
  overall_score: number;
  section_scores: {
    voltage_specs: number;
    current_specs: number;
    temperature_specs: number;
    package_specs: number;
    component_classification: number;
    parameter_extraction: number;
  };
  warnings: string[];
  recommendations: string[];
  errors: string[];
}

export interface UniversalTechnicalData {
  // Component classification
  component_category: ComponentCategory;
  component_type: string;
  
  // Dynamic parameters (not hardcoded)
  parameters: Record<string, ParameterValue>;
  
  // Common patterns (Phase 1)
  voltage_specs: VoltageSpecification[];
  current_specs: CurrentSpecification[];
  temperature_specs: TemperatureSpecification[];
  package_specs: PackageSpecification[];
  
  // Component-specific data (Phase 2)
  component_specific_data: ComponentSpecificData;
  
  // Tables and structured content
  tables: TableData[];
  
  // Metadata and traceability
  extraction_method: string;
  traceability: TraceabilityInfo;
}

export interface ComponentCategory {
  primary: string; // 'Memory', 'Logic', 'Analog', 'Power', 'Sensor', 'Passive'
  secondary: string; // 'EEPROM', 'Flash', 'SRAM', 'MCU', 'OpAmp', 'Voltage Regulator'
  subcategory?: string; // 'Serial', 'Parallel', 'Low Power', 'High Speed'
  confidence: number; // 0-1 confidence in classification
}

export interface ParameterValue {
  name: string;
  value: string | number;
  unit?: string;
  conditions?: string;
  min?: string | number;
  max?: string | number;
  typical?: string | number;
  source: 'extracted' | 'inferred' | 'fallback';
  confidence?: number;
  validation_status?: 'valid' | 'suspicious' | 'invalid';
  page_reference?: string;
  section_reference?: string;
  table_reference?: string;
}

export interface VoltageSpecification {
  parameter: string;
  value: string;
  unit: string;
  conditions?: string;
  min?: string;
  max?: string;
  typical?: string;
  source: 'extracted' | 'inferred';
}

export interface CurrentSpecification {
  parameter: string;
  value: string;
  unit: string;
  conditions?: string;
  min?: string;
  max?: string;
  typical?: string;
  source: 'extracted' | 'inferred';
}

export interface TemperatureSpecification {
  parameter: string;
  value: string;
  unit: string;
  conditions?: string;
  min?: string;
  max?: string;
  typical?: string;
  source: 'extracted' | 'inferred';
}

export interface PackageSpecification {
  package_type: string;
  dimensions?: any;
  pin_count?: number;
  pin_configuration?: any[];
  source: 'extracted' | 'inferred';
}

export interface ComponentSpecificData {
  // Memory-specific
  memory_organization?: any;
  timing_characteristics?: any;
  protocol_behavior?: any;
  endurance?: any;
  data_retention?: any;
  pinout?: any;
  device_addressing?: any;
  esd_protection?: any;
  ordering_codes?: any;
  figure_table_references?: any;
  electrical_characteristics?: any;
  behavioral_specifications?: any;
  
  // Logic-specific
  logic_family?: any;
  propagation_delay?: any;
  fanout?: any;
  
  // Analog-specific
  gain?: any;
  bandwidth?: any;
  noise?: any;
  offset?: any;
  
  // Power-specific
  efficiency?: any;
  thermal?: any;
  protection?: any;
  
  // Generic
  features?: string[];
  applications?: string[];
  
  // Part-specific variations
  part_variations?: any;
  
  // Enhanced extraction for missing data
  absolute_maximum_ratings?: any;
  ac_dc_characteristics?: any;
  write_protect_logic?: any;
  block_diagrams?: any;
  applications_description?: any;
  
  // Additional missing sections
  pin_configuration?: any;
  test_conditions?: any;
  reliability_data?: any;
  environmental_ratings?: any;
  compliance_certifications?: any;
}

export interface TableData {
  table_type: string;
  headers: string[];
  data: string[][];
  source_method: string;
  enhanced_data?: any;
}

export interface EnhancedTableData {
  table_type: string;
  [key: string]: any;
}

export interface PageContent {
  page_number: number;
  text: string;
  text_blocks: TextBlock[];
  tables: TableData[];
  images: ImageData[];
}

export interface TextBlock {
  text: string;
  bbox: BoundingBox;
  font: string;
  size: number;
  source_method?: string;
}

export interface ImageData {
  data: any;
  bbox: BoundingBox;
  page: number;
}

export interface BoundingBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  width: number;
  height: number;
}

export interface TraceabilityInfo {
  extraction_timestamp: string;
  source_pdf: string;
  extraction_method: string;
  data_quality: string;
  missing_sections: string[];
  extraction_notes: string[];
}

// Legacy interfaces for backward compatibility
export interface ComponentData {
  code: string;
  power_rating: string;
  tolerance: string;
  package_type: string;
  found_in_text: boolean;
}

export interface ElectricalCharacteristic {
  parameter: string;
  value: string;
  unit: string;
  conditions: string;
  found_in_text: boolean;
}

export interface TestCondition {
  test_name: string;
  conditions: string;
  requirements: string;
  details?: string;
  found_in_text: boolean;
}

export interface PackagingInfo {
  type: string;
  value: string;
  found_in_text: boolean;
}

export interface LLMEnhancement {
  timestamp: string;
  model: string;
  enhanced_structure: any;
  parse_error: string | null;
  error: string | null;
}

export interface AbsoluteMaximumRating {
  parameter: string;
  value: string;
  unit: string;
  conditions: string;
  notes?: string;
}

export interface ACTimingCharacteristic {
  parameter: string;
  symbol: string;
  max_value: string;
  unit: string;
  conditions: string;
}

export interface PinConfiguration {
  pin_number: string;
  pin_name: string;
  pin_function: string;
  pin_type: string;
  pin_description: string;
  package_applicable: string[];
}

export interface PartNumberBreakdown {
  base_part: string;
  suffix: string;
  meaning: string;
  example: string;
}

export interface DeviceVariant {
  variant_id: string;
  density_bits: number;
  density_bytes: number;
  pages: number;
  page_size: number;
  addressing_bits: number;
  address_pins: string[];
  features: string[];
}
