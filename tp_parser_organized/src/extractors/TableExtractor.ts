/**
 * Table Extractor - Automatically detects and parses table structures
 * Focuses on understanding datasheet table formats regardless of content
 */

export interface TableStructure {
  table_type: 'dc_characteristics' | 'absolute_maximum_ratings' | 'timing_specifications' | 'package_information' | 'unknown';
  confidence: number;
  headers: string[];
  rows: TableRow[];
  extracted_data: Record<string, any>;
}

export interface TableRow {
  parameter: string;
  min?: string;
  typical?: string;
  max?: string;
  unit?: string;
  conditions?: string;
  notes?: string;
}

export class TableExtractor {
  
  /**
   * Extract table structures from text data
   */
  public extractTables(text: string): TableStructure[] {
    const tables: TableStructure[] = [];
    
    // Split text into potential table sections
    const sections = this.splitIntoSections(text);
    
    for (const section of sections) {
      const table = this.analyzeSection(section);
      if (table && table.confidence > 0.3) {
        tables.push(table);
      }
    }
    
    return tables;
  }
  
  /**
   * Split text into logical sections that might contain tables
   */
  private splitIntoSections(text: string): string[] {
    const sections: string[] = [];
    
    // Common section headers in datasheets
    const sectionPatterns = [
      /(?:^|\n)(?:Table\s+\d+[-\s]*)?(?:DC\s+)?Characteristics?(?:\s*[:\-])?/gi,
      /(?:^|\n)(?:Table\s+\d+[-\s]*)?(?:AC\s+)?Characteristics?(?:\s*[:\-])?/gi,
      /(?:^|\n)(?:Table\s+\d+[-\s]*)?Absolute\s+Maximum\s+Ratings?(?:\s*[:\-])?/gi,
      /(?:^|\n)(?:Table\s+\d+[-\s]*)?Timing\s+(?:Characteristics?|Specifications?)(?:\s*[:\-])?/gi,
      /(?:^|\n)(?:Table\s+\d+[-\s]*)?Package\s+(?:Information|Specifications?)(?:\s*[:\-])?/gi,
      /(?:^|\n)(?:Table\s+\d+[-\s]*)?Operating\s+Conditions?(?:\s*[:\-])?/gi
    ];
    
    let lastIndex = 0;
    for (const pattern of sectionPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        if (match.index > lastIndex) {
          const section = text.substring(lastIndex, match.index).trim();
          if (section.length > 50) { // Minimum section size
            sections.push(section);
          }
          lastIndex = match.index;
        }
      }
    }
    
    // Add the last section
    if (lastIndex < text.length) {
      const section = text.substring(lastIndex).trim();
      if (section.length > 50) {
        sections.push(section);
      }
    }
    
    return sections;
  }
  
  /**
   * Analyze a section to determine if it contains a table and extract data
   */
  private analyzeSection(section: string): TableStructure | null {
    // Detect table type based on content
    const tableType = this.detectTableType(section);
    
    // Extract table structure
    const structure = this.extractTableStructure(section, tableType);
    
    if (!structure) {
      return null;
    }
    
    // Extract structured data based on table type
    const extractedData = this.extractStructuredData(section, tableType, structure);
    
    return {
      table_type: tableType,
      confidence: this.calculateConfidence(section, tableType, structure),
      headers: structure.headers,
      rows: structure.rows,
      extracted_data: extractedData
    };
  }
  
  /**
   * Detect the type of table based on content
   */
  private detectTableType(section: string): TableStructure['table_type'] {
    const lowerSection = section.toLowerCase();
    
    if (lowerSection.includes('dc characteristics') || 
        lowerSection.includes('supply current') || 
        lowerSection.includes('icc') || 
        lowerSection.includes('isb')) {
      return 'dc_characteristics';
    }
    
    if (lowerSection.includes('absolute maximum') || 
        lowerSection.includes('max ratings') || 
        lowerSection.includes('stress ratings')) {
      return 'absolute_maximum_ratings';
    }
    
    if (lowerSection.includes('timing') || 
        lowerSection.includes('twh') || 
        lowerSection.includes('tsu') || 
        lowerSection.includes('th')) {
      return 'timing_specifications';
    }
    
    if (lowerSection.includes('package') || 
        lowerSection.includes('pin') || 
        lowerSection.includes('lead')) {
      return 'package_information';
    }
    
    return 'unknown';
  }
  
  /**
   * Extract table structure (headers and rows)
   */
  private extractTableStructure(section: string, tableType: TableStructure['table_type']): { headers: string[], rows: TableRow[] } | null {
    const lines = section.split('\n').filter(line => line.trim().length > 0);
    
    if (lines.length < 3) {
      return null; // Need at least headers + 2 data rows
    }
    
    // Try to identify headers
    const headers = this.extractHeaders(lines[0]);
    if (headers.length < 2) {
      return null;
    }
    
    // Extract data rows
    const rows: TableRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const row = this.parseTableRow(lines[i], headers, tableType);
      if (row) {
        rows.push(row);
      }
    }
    
    return { headers, rows };
  }
  
  /**
   * Extract table headers from the first line
   */
  private extractHeaders(headerLine: string): string[] {
    // Common header patterns in datasheets
    const headerPatterns = [
      /(Parameter|Symbol|Min|Typ|Max|Unit|Test\s+Conditions?|Notes?)/gi,
      /(Min|Typ|Max|Unit)/gi,
      /(Parameter|Value|Unit|Conditions?)/gi
    ];
    
    for (const pattern of headerPatterns) {
      const matches = headerLine.match(pattern);
      if (matches && matches.length >= 2) {
        return matches;
      }
    }
    
    // Fallback: split by common delimiters
    return headerLine.split(/[\s\t,;|]+/).filter(h => h.trim().length > 0);
  }
  
  /**
   * Parse a table row into structured data
   */
  private parseTableRow(line: string, headers: string[], tableType: TableStructure['table_type']): TableRow | null {
    const parts = line.split(/[\s\t,;|]+/).filter(p => p.trim().length > 0);
    
    if (parts.length < 2) {
      return null;
    }
    
    const row: TableRow = {
      parameter: parts[0]
    };
    
    // Parse values based on table type and headers
    if (tableType === 'dc_characteristics') {
      row.min = this.extractValue(parts, 'min');
      row.typical = this.extractValue(parts, 'typ');
      row.max = this.extractValue(parts, 'max');
      row.unit = this.extractUnit(parts);
      row.conditions = this.extractConditions(parts);
    } else if (tableType === 'absolute_maximum_ratings') {
      row.min = this.extractValue(parts, 'min');
      row.max = this.extractValue(parts, 'max');
      row.unit = this.extractUnit(parts);
    } else if (tableType === 'timing_specifications') {
      row.min = this.extractValue(parts, 'min');
      row.max = this.extractValue(parts, 'max');
      row.unit = this.extractUnit(parts);
      row.conditions = this.extractConditions(parts);
    }
    
    return row;
  }
  
  /**
   * Extract a specific value type from row parts
   */
  private extractValue(parts: string[], valueType: string): string | undefined {
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i].toLowerCase();
      if (part.includes(valueType) && i + 1 < parts.length) {
        return parts[i + 1];
      }
    }
    return undefined;
  }
  
  /**
   * Extract unit from row parts
   */
  private extractUnit(parts: string[]): string | undefined {
    const unitPatterns = [/([μu]?[av]|[m]?[av]|°[cf]|ns|ms|μs|us|khz|mhz|ghz)/i];
    
    for (const part of parts) {
      for (const pattern of unitPatterns) {
        const match = part.match(pattern);
        if (match) {
          return match[1];
        }
      }
    }
    return undefined;
  }
  
  /**
   * Extract test conditions from row parts
   */
  private extractConditions(parts: string[]): string | undefined {
    const conditionPatterns = [
      /vcc\s*=\s*[\d.]+v/gi,
      /read\s+at\s+[\d.]+/gi,
      /write\s+at\s+[\d.]+/gi
    ];
    
    for (const part of parts) {
      for (const pattern of conditionPatterns) {
        if (pattern.test(part)) {
          return part;
        }
      }
    }
    return undefined;
  }
  
  /**
   * Extract structured data based on table type
   */
  private extractStructuredData(section: string, tableType: TableStructure['table_type'], structure: { headers: string[], rows: TableRow[] }): Record<string, any> {
    const data: Record<string, any> = {};
    
    if (tableType === 'dc_characteristics') {
      data.supply_currents = structure.rows.filter(row => 
        row.parameter.toLowerCase().includes('icc') || 
        row.parameter.toLowerCase().includes('supply')
      );
      data.standby_currents = structure.rows.filter(row => 
        row.parameter.toLowerCase().includes('isb') || 
        row.parameter.toLowerCase().includes('standby')
      );
      data.test_conditions = this.extractTestConditions(section);
    } else if (tableType === 'absolute_maximum_ratings') {
      data.temperature = structure.rows.filter(row => 
        row.parameter.toLowerCase().includes('temperature') || 
        row.parameter.toLowerCase().includes('temp')
      );
      data.voltage = structure.rows.filter(row => 
        row.parameter.toLowerCase().includes('voltage') || 
        row.parameter.toLowerCase().includes('vcc')
      );
      data.current = structure.rows.filter(row => 
        row.parameter.toLowerCase().includes('current')
      );
    }
    
    return data;
  }
  
  /**
   * Extract test conditions from text
   */
  private extractTestConditions(text: string): Record<string, string> {
    const conditions: Record<string, string> = {};
    
    const patterns = [
      { key: 'read_frequency', pattern: /read\s+at\s+([\d.]+)\s*(khz|mhz)/gi },
      { key: 'write_frequency', pattern: /write\s+at\s+([\d.]+)\s*(khz|mhz)/gi },
      { key: 'vcc_level', pattern: /vcc\s*=\s*([\d.]+)\s*v/gi }
    ];
    
    for (const { key, pattern } of patterns) {
      const match = text.match(pattern);
      if (match) {
        conditions[key] = match[1] + (match[2] || '');
      }
    }
    
    return conditions;
  }
  
  /**
   * Calculate confidence score for table extraction
   */
  private calculateConfidence(section: string, tableType: TableStructure['table_type'], structure: { headers: string[], rows: TableRow[] }): number {
    let confidence = 0.5; // Base confidence
    
    // Increase confidence based on structure quality
    if (structure.headers.length >= 3) confidence += 0.2;
    if (structure.rows.length >= 2) confidence += 0.2;
    
    // Increase confidence based on content relevance
    if (tableType !== 'unknown') confidence += 0.1;
    
    // Increase confidence based on data consistency
    const hasValues = structure.rows.some(row => row.min || row.max || row.typical);
    if (hasValues) confidence += 0.1;
    
    return Math.min(confidence, 1.0);
  }
}
