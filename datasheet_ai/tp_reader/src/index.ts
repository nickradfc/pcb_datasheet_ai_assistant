#!/usr/bin/env node

/**
 * Universal PDF Parser for Technical Datasheets
 * Entry point for the command-line interface
 */

import { UniversalParser } from './UniversalParser.js';
import { ParserConfig } from './types.js';

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Usage: node dist/index.js <pdf-file> [--use-llm]');
    console.log('');
    console.log('Options:');
    console.log('  --use-llm    Enable LLM enhancement (requires OPENAI_API_KEY)');
    console.log('');
    console.log('Environment Variables:');
    console.log('  OPENAI_API_KEY    OpenAI API key for LLM enhancement');
    console.log('');
    console.log('Example:');
    console.log('  node dist/index.js datasheet.pdf --use-llm');
    process.exit(1);
  }

  const pdfPath = args[0];
  const useLLM = args.includes('--use-llm');
  
  // Check if PDF file exists
  if (!require('fs').existsSync(pdfPath)) {
    console.error(`❌ PDF file not found: ${pdfPath}`);
    process.exit(1);
  }

  // Get OpenAI API key
  const openaiApiKey = process.env.OPENAI_API_KEY;
  
  if (useLLM && !openaiApiKey) {
    console.error('❌ LLM enhancement requested but OPENAI_API_KEY not set');
    console.log('Please set the OPENAI_API_KEY environment variable or remove --use-llm flag');
    process.exit(1);
  }

  // Configure parser
  const config: ParserConfig = {
    openaiApiKey: openaiApiKey || undefined,
    resultsDir: './results'
  };

  console.log('🚀 Universal PDF Parser Starting...');
  console.log(`📄 PDF File: ${pdfPath}`);
  console.log(`🤖 LLM Enhancement: ${useLLM ? 'Enabled' : 'Disabled'}`);
  console.log(`📁 Results Directory: ${config.resultsDir}`);
  console.log('');

  try {
    // Create parser instance
    const parser = new UniversalParser(config);
    
    // Parse PDF
    const results = await parser.parsePDF(pdfPath, useLLM);
    
    // Display summary
    console.log('');
    console.log('📊 Extraction Summary:');
    console.log(`  • Component: ${results.technical_data.component_category.primary} - ${results.technical_data.component_category.secondary}`);
    console.log(`  • Confidence: ${Math.round(results.technical_data.component_category.confidence * 100)}%`);
    console.log(`  • Text Blocks: ${results.merged_content.text_blocks.length}`);
    console.log(`  • Tables: ${results.merged_content.tables.length}`);
    console.log(`  • Parameters: ${Object.keys(results.technical_data.parameters).length}`);
    console.log(`  • Overall Score: ${results.validation.overall_score}/100`);
    
    // Display validation details
    if (results.validation.warnings.length > 0) {
      console.log('');
      console.log('⚠️  Warnings:');
      results.validation.warnings.forEach(warning => console.log(`  • ${warning}`));
    }
    
    if (results.validation.recommendations.length > 0) {
      console.log('');
      console.log('💡 Recommendations:');
      results.validation.recommendations.forEach(rec => console.log(`  • ${rec}`));
    }
    
    // Display cross-validation insights if available
    if ((results as any).cross_validation) {
      const cv = (results as any).cross_validation;
      console.log('');
      console.log('🔍 Cross-Method Validation:');
      console.log(`  • Data Consistency: ${cv.data_consistency?.consistency_level || 'Unknown'}`);
      console.log(`  • Best Method: ${cv.data_consistency?.best_method || 'Unknown'}`);
    }
    
    console.log('');
    console.log('✅ Parsing completed successfully!');
    console.log(`📁 Results saved to: ${config.resultsDir}`);
    
    // Cleanup
    await parser.cleanup();
    
  } catch (error) {
    console.error('❌ Error during parsing:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run main function
main().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
