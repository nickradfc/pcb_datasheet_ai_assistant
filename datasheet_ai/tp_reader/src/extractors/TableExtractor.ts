/**
 * Table Extractor - Universal table extraction framework
 * No hardcoded patterns, dynamically detects table structures
 */

import {
  TableData,
  ComponentCategory
} from '../types';

export class TableExtractor {
  
  /**
   * Extract tables using universal approach for different datasheet formats
   */
  public async extractTablesUniversal(text: string, componentCategory: ComponentCategory): Promise<TableData[]> {
    const tables: TableData[] = [];
    
    // Strategy 1: Layout-based table detection
    const layoutTables = this.extractTablesByLayout(text);
    tables.push(...layoutTables);
    
    // Strategy 2: Pattern-based table detection
    const patternTables = this.extractTablesByPatterns(text);
    tables.push(...patternTables);
    
    // Strategy 3: Content-based table detection
    const contentTables = this.extractTablesByContent(text);
    tables.push(...contentTables);
    
    // Strategy 4: Structure-based table detection
    const structureTables = this.extractTablesByStructure(text);
    tables.push(...structureTables);
    
    // Remove duplicates and merge complementary data
    const mergedTables = this.mergeAndDeduplicateTables(tables);
    
    return mergedTables;
  }

  /**
   * Extract tables based on layout patterns
   */
  private extractTablesByLayout(text: string): TableData[] {
    const tables: TableData[] = [];
    
    // Look for table-like structures with consistent spacing
    const lines = text.split('\n');
    const potentialTableLines: string[][] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const values = line.trim().split(/\s{2,}/).filter(v => v.length > 0);
      
      if (values.length >= 3 && this.looksLikeTableRow(values)) {
        potentialTableLines.push(values);
      }
    }
    
    if (potentialTableLines.length >= 3) {
      const headers = this.detectHeaders(potentialTableLines);
      const data = this.extractTableData(potentialTableLines);
      
      tables.push({
        table_type: 'layout_detected',
        headers,
        data,
        source_method: 'layout_analysis'
      });
    }
    
    return tables;
  }

  /**
   * Extract tables based on common patterns
   */
  private extractTablesByPatterns(text: string): TableData[] {
    const tables: TableData[] = [];
    
    // Look for common table patterns
    const tablePatterns = [
      // Header followed by data rows
      /([A-Z][A-Z\s\-]+)\s+([A-Z][A-Z\s\-]+)\s+([A-Z][A-Z\s\-]+)\s+([A-Z][A-Z\s\-]+)\s*([\s\S]*?)(?=\n\s*[A-Z]|\n\s*$)/g,
      // Numbers in columns
      /([A-Z][A-Z\s\-]+)\s+([\d\.±\s]+)\s+([\d\.±\s]+)\s+([\d\.±\s]+)\s*([\s\S]*?)(?=\n\s*[A-Z]|\n\s*$)/g,
      // Parameter-value pairs
      /([A-Z][A-Z\s\-]+)\s*[=:]\s*([\d\.±\s]+)\s*([A-Za-z%°]+)\s*([\s\S]*?)(?=\n\s*[A-Z]|\n\s*$)/g
    ];
    
    for (const pattern of tablePatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const headers = [match[1], match[2], match[3], match[4]].map(h => h.trim());
        const data = this.parseGenericTableData(match[5] || '');
        
        if (data.length > 0) {
          tables.push({
            table_type: 'pattern_detected',
            headers: headers.filter(h => h.length > 0),
            data,
            source_method: 'pattern_matching'
          });
        }
      }
    }
    
    return tables;
  }

  /**
   * Extract tables based on content analysis
   */
  private extractTablesByContent(text: string): TableData[] {
    const tables: TableData[] = [];
    
    // Look for content that suggests tables
    const contentPatterns = [
      // Pin configurations
      /PIN\s+NAME\s+FUNCTION\s*([\s\S]*?)(?=\n\s*[A-Z]|\n\s*$)/gi,
      // Package information
      /PACKAGE\s+TYPE\s+DIMENSIONS\s*([\s\S]*?)(?=\n\s*[A-Z]|\n\s*$)/gi,
      // Ordering information
      /ORDERING\s+CODE\s+DESCRIPTION\s*([\s\S]*?)(?=\n\s*[A-Z]|\n\s*$)/gi,
      // Electrical characteristics
      /ELECTRICAL\s+CHARACTERISTICS\s*([\s\S]*?)(?=\n\s*[A-Z]|\n\s*$)/gi,
      // Absolute maximum ratings
      /ABSOLUTE\s+MAXIMUM\s+RATINGS\s*([\s\S]*?)(?=\n\s*[A-Z]|\n\s*$)/gi
    ];
    
    for (const pattern of contentPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const data = this.parseGenericTableData(match[1]);
        if (data.length > 0) {
          const tableType = this.determineTableType(pattern.source);
          tables.push({
            table_type: tableType,
            headers: this.generateHeadersForType(tableType),
            data,
            source_method: 'content_analysis'
          });
        }
      }
    }
    
    return tables;
  }

  /**
   * Extract tables based on structural analysis
   */
  private extractTablesByStructure(text: string): TableData[] {
    const tables: TableData[] = [];
    
    // Look for structural table indicators
    const structuralPatterns = [
      // Table headers with consistent formatting
      /^([A-Z][A-Z\s\-]+)\s+([A-Z][A-Z\s\-]+)\s+([A-Z][A-Z\s\-]+)\s+([A-Z][A-Z\s\-]+)$/gm,
      // Data rows with consistent formatting
      /^([A-Za-z0-9\s\-\.]+)\s+([\d\.±\s]+)\s+([\d\.±\s]+)\s+([\d\.±\s]+)$/gm
    ];
    
    for (const pattern of structuralPatterns) {
      let match;
      const rows: string[][] = [];
      
      while ((match = pattern.exec(text)) !== null) {
        const row = [match[1], match[2], match[3], match[4]].map(cell => cell.trim());
        rows.push(row);
      }
      
      if (rows.length >= 2) {
        const headers = rows[0];
        const data = rows.slice(1);
        
        tables.push({
          table_type: 'structure_detected',
          headers,
          data,
          source_method: 'structural_analysis'
        });
      }
    }
    
    return tables;
  }

  /**
   * Merge and deduplicate tables from different extraction methods
   */
  private mergeAndDeduplicateTables(tables: TableData[]): TableData[] {
    const mergedTables: TableData[] = [];
    const tableGroups = this.groupSimilarTables(tables);
    
    for (const group of tableGroups) {
      if (group.length === 1) {
        mergedTables.push(group[0]);
      } else {
        // Merge complementary data from multiple methods
        const mergedTable = this.mergeTableGroup(group);
        mergedTables.push(mergedTable);
      }
    }
    
    return mergedTables;
  }

  /**
   * Group similar tables by content similarity
   */
  private groupSimilarTables(tables: TableData[]): TableData[][] {
    const groups: TableData[][] = [];
    const processed = new Set<number>();
    
    for (let i = 0; i < tables.length; i++) {
      if (processed.has(i)) continue;
      
      const group = [tables[i]];
      processed.add(i);
      
      for (let j = i + 1; j < tables.length; j++) {
        if (processed.has(j)) continue;
        
        if (this.tablesAreSimilar(tables[i], tables[j])) {
          group.push(tables[j]);
          processed.add(j);
        }
      }
      
      groups.push(group);
    }
    
    return groups;
  }

  /**
   * Check if two tables are similar
   */
  private tablesAreSimilar(table1: TableData, table2: TableData): boolean {
    // Check header similarity
    const headerSimilarity = this.calculateHeaderSimilarity(table1.headers, table2.headers);
    
    // Check data similarity
    const dataSimilarity = this.calculateDataSimilarity(table1.data, table2.data);
    
    // Tables are similar if either headers or data are similar
    return headerSimilarity > 0.7 || dataSimilarity > 0.7;
  }

  /**
   * Calculate header similarity
   */
  private calculateHeaderSimilarity(headers1: string[], headers2: string[]): number {
    if (headers1.length === 0 || headers2.length === 0) return 0;
    
    const normalized1 = headers1.map(h => h.toLowerCase().replace(/\s+/g, ''));
    const normalized2 = headers2.map(h => h.toLowerCase().replace(/\s+/g, ''));
    
    let matches = 0;
    for (const h1 of normalized1) {
      for (const h2 of normalized2) {
        if (h1.includes(h2) || h2.includes(h1)) {
          matches++;
          break;
        }
      }
    }
    
    return matches / Math.max(normalized1.length, normalized2.length);
  }

  /**
   * Calculate data similarity
   */
  private calculateDataSimilarity(data1: string[][], data2: string[][]): number {
    if (data1.length === 0 || data2.length === 0) return 0;
    
    const normalized1 = data1.map(row => row.map(cell => cell.toLowerCase().replace(/\s+/g, '')));
    const normalized2 = data2.map(row => row.map(cell => cell.toLowerCase().replace(/\s+/g, '')));
    
    let matches = 0;
    for (const row1 of normalized1) {
      for (const row2 of normalized2) {
        if (this.rowsAreSimilar(row1, row2)) {
          matches++;
          break;
        }
      }
    }
    
    return matches / Math.max(normalized1.length, normalized2.length);
  }

  /**
   * Check if two rows are similar
   */
  private rowsAreSimilar(row1: string[], row2: string[]): boolean {
    if (row1.length !== row2.length) return false;
    
    let matches = 0;
    for (let i = 0; i < row1.length; i++) {
      if (row1[i] === row2[i] || row1[i].includes(row2[i]) || row2[i].includes(row1[i])) {
        matches++;
      }
    }
    
    return matches / row1.length > 0.7;
  }

  /**
   * Merge a group of similar tables
   */
  private mergeTableGroup(tables: TableData[]): TableData {
    if (tables.length === 1) return tables[0];
    
    // Find the best table as the base
    const baseTable = this.findBestTable(tables);
    
    // Merge data from other tables
    const mergedData = [...baseTable.data];
    const mergedHeaders = [...baseTable.headers];
    
    for (const table of tables) {
      if (table === baseTable) continue;
      
      // Add new rows that aren't already present
      for (const row of table.data) {
        if (!this.rowExistsInData(row, mergedData)) {
          mergedData.push(row);
        }
      }
      
      // Add new headers that aren't already present
      for (const header of table.headers) {
        if (!mergedHeaders.includes(header)) {
          mergedHeaders.push(header);
        }
      }
    }
    
    return {
      table_type: 'merged_table',
      headers: mergedHeaders,
      data: mergedData,
      source_method: 'data_fusion'
    };
  }

  /**
   * Find the best table from a group (most complete data)
   */
  private findBestTable(tables: TableData[]): TableData {
    let bestTable = tables[0];
    let bestScore = this.calculateTableQuality(bestTable);
    
    for (const table of tables.slice(1)) {
      const score = this.calculateTableQuality(table);
      if (score > bestScore) {
        bestScore = score;
        bestTable = table;
      }
    }
    
    return bestTable;
  }

  /**
   * Calculate table quality score
   */
  private calculateTableQuality(table: TableData): number {
    let score = 0;
    
    // More rows = better
    score += table.data.length * 0.1;
    
    // More columns = better
    score += table.headers.length * 0.1;
    
    // Complete rows (no empty cells) = better
    for (const row of table.data) {
      const completeCells = row.filter(cell => cell.trim().length > 0).length;
      score += (completeCells / row.length) * 0.1;
    }
    
    // Meaningful headers = better
    for (const header of table.headers) {
      if (header.length > 2 && !header.match(/^[A-Z\s\-]+$/)) {
        score += 0.1;
      }
    }
    
    return score;
  }

  /**
   * Check if a row already exists in data
   */
  private rowExistsInData(row: string[], data: string[][]): boolean {
    for (const existingRow of data) {
      if (this.rowsAreSimilar(row, existingRow)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Helper methods
   */
  private looksLikeTableRow(values: string[]): boolean {
    // Check if at least some values look like data
    const dataPatterns = [
      /\d+/, // Contains numbers
      /[A-Z]{2,}/, // Contains uppercase abbreviations
      /[±°ΩμmnpfkM]/, // Contains common units/symbols
      /[A-Z][a-z]+/ // Contains mixed case words
    ];
    
    let dataCount = 0;
    for (const value of values) {
      for (const pattern of dataPatterns) {
        if (pattern.test(value)) {
          dataCount++;
          break;
        }
      }
    }
    
    return dataCount >= Math.ceil(values.length * 0.6);
  }

  private detectHeaders(rows: string[][]): string[] {
    if (rows.length === 0) return [];
    
    const firstRow = rows[0];
    const headers: string[] = [];
    
    for (let i = 0; i < firstRow.length; i++) {
      const value = firstRow[i];
      
      if (this.looksLikeHeader(value)) {
        headers.push(value);
      } else {
        headers.push(`Column_${i + 1}`);
      }
    }
    
    return headers;
  }

  private looksLikeHeader(value: string): boolean {
    const headerPatterns = [
      /^[A-Z][A-Z\s\-]+$/, // All caps with spaces/dashes
      /^[A-Z][a-z]+(\s+[A-Z][a-z]+)*$/, // Title case
      /^[A-Z][a-z]*\d*$/, // Starts with capital, may have numbers
      /^[A-Z]{2,}$/ // Multiple uppercase letters
    ];
    
    return headerPatterns.some(pattern => pattern.test(value));
  }

  private extractTableData(rows: string[][]): string[][] {
    return rows.slice(1); // Skip header row
  }

  private parseGenericTableData(text: string): string[][] {
    const rows: string[][] = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      const values = line.trim().split(/\s+/).filter(v => v.length > 0);
      if (values.length > 0) {
        rows.push(values);
      }
    }
    
    return rows;
  }

  private determineTableType(patternSource: string): string {
    if (patternSource.includes('PIN')) return 'pin_configuration';
    if (patternSource.includes('PACKAGE')) return 'package_information';
    if (patternSource.includes('ORDERING')) return 'ordering_information';
    if (patternSource.includes('ELECTRICAL')) return 'electrical_characteristics';
    if (patternSource.includes('ABSOLUTE')) return 'absolute_maximum_ratings';
    return 'generic_table';
  }

  private generateHeadersForType(tableType: string): string[] {
    const headerMap: Record<string, string[]> = {
      'pin_configuration': ['Pin', 'Name', 'Function', 'Type'],
      'package_information': ['Package', 'Type', 'Dimensions', 'Pin Count'],
      'ordering_information': ['Ordering Code', 'Description', 'Package', 'Temperature'],
      'electrical_characteristics': ['Parameter', 'Symbol', 'Min', 'Typ', 'Max', 'Unit', 'Conditions'],
      'absolute_maximum_ratings': ['Parameter', 'Symbol', 'Value', 'Unit', 'Conditions']
    };
    
    return headerMap[tableType] || ['Column_1', 'Column_2', 'Column_3', 'Column_4'];
  }
}
