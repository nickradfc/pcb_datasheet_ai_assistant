#!/usr/bin/env node

/**
 * LLM CLI Entry Point for Technical Datasheet Analysis
 */

import { LLMCLI, LLMCLIConfig } from './cli/LLMCLI.js';

async function main() {
  try {
    // Check for OpenAI API key
    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
      console.error('❌ OPENAI_API_KEY environment variable is required');
      console.log('Please set your OpenAI API key:');
      console.log('  export OPENAI_API_KEY="your-api-key-here"');
      process.exit(1);
    }

    // Configure LLM CLI
    const config: LLMCLIConfig = {
      openaiApiKey,
      model: 'gpt-4',
      resultsDir: './results',
      maxTokens: 2000,
      temperature: 0.7
    };

    // Create and start LLM CLI
    const llmCli = new LLMCLI(config);
    await llmCli.start();
    
  } catch (error) {
    console.error('❌ Error starting LLM CLI:', error);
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
