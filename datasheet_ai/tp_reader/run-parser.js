#!/usr/bin/env node

/**
 * Direct runner for the TypeScript PDF Parser
 * This bypasses npm start issues with argument passing
 */

const { spawn } = require('child_process');
const path = require('path');

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log("Usage: node run-parser.js <pdf_path> [--openai-key <key>] [--use-llm] [--results-dir <dir>]");
    console.log("Example: node run-parser.js datasheet.pdf --openai-key sk-... --use-llm");
    process.exit(1);
  }

  // Build the project first
  console.log("🔨 Building TypeScript project...");
  const buildResult = spawn('npm', ['run', 'build'], { stdio: 'inherit' });
  
  buildResult.on('close', (code) => {
    if (code !== 0) {
      console.error("❌ Build failed");
      process.exit(code);
    }
    
    console.log("✅ Build completed");
    
    // Run the built parser
    const parserPath = path.join(__dirname, 'dist', 'index.js');
    const parserArgs = [parserPath, ...args];
    
    console.log(`🚀 Running parser: node ${parserArgs.join(' ')}`);
    
    const parser = spawn('node', parserArgs, { stdio: 'inherit' });
    
    parser.on('close', (code) => {
      if (code !== 0) {
        console.error(`❌ Parser failed with exit code ${code}`);
        process.exit(code);
      }
      console.log("✅ Parser completed successfully");
    });
  });
}

main().catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
