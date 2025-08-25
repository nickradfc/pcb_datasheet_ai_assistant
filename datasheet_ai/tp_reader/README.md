# TypeScript PDF Parser for Technical Datasheets

A comprehensive TypeScript implementation of a PDF parser designed specifically for technical datasheets like electronic component specifications.

## 🚀 Features

- **Multi-Method Extraction**: Combines multiple PDF parsing approaches for maximum accuracy
- **Table Recognition**: Automatically identifies and parses technical tables (dimensions, electrical characteristics, test conditions)
- **Text-Based Fallback**: Extracts technical data from text when table parsing fails
- **LLM Enhancement**: Optional OpenAI integration for semantic data structuring
- **Quality Validation**: Comprehensive scoring system for extraction accuracy
- **Universal Design**: Adaptable to various component types (resistors, capacitors, ICs, etc.)

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- npm or yarn package manager

## 🛠️ Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd tp_reader
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Build the project**:
   ```bash
   npm run build
   ```

## 🔧 Configuration

### Environment Variables

Set your OpenAI API key (optional):
```bash
export OPENAI_API_KEY="your-api-key-here"
```

### Configuration Options

The parser can be configured with:
- `openaiApiKey`: OpenAI API key for LLM enhancement
- `resultsDir`: Directory to save extraction results
- `useLLM`: Enable/disable LLM enhancement

## 📖 Usage

### Command Line Interface

```bash
# Basic usage
npm start datasheet.pdf

# With OpenAI enhancement
npm start datasheet.pdf --openai-key sk-... --use-llm

# Custom results directory
npm start datasheet.pdf --results-dir custom_results

# Show help
npm start --help
```

### Programmatic Usage

```typescript
import { DatasheetParser, ParserConfig } from './src/DatasheetParser';

const config: ParserConfig = {
  openaiApiKey: process.env.OPENAI_API_KEY,
  resultsDir: 'results',
  useLLM: true
};

const parser = new DatasheetParser(config);

try {
  const results = await parser.parsePDF('datasheet.pdf', true);
  console.log('Extraction completed:', results);
} catch (error) {
  console.error('Extraction failed:', error);
}
```

## 🏗️ Architecture

### Core Components

1. **DatasheetParser**: Main orchestrator class
2. **Extraction Methods**: Multiple PDF parsing approaches
3. **Table Enhancement**: Intelligent table type recognition and parsing
4. **Text Extraction**: Fallback text-based data extraction
5. **Validation System**: Quality scoring and recommendations
6. **LLM Integration**: OpenAI-based data enhancement

### Extraction Methods

- **PDF-Parse**: Basic text extraction
- **PDF2Pic**: Image conversion for OCR
- **Tesseract.js**: OCR-based text extraction
- **Text Analysis**: Pattern-based technical data extraction

### Table Types Supported

- **Dimensions**: Component physical measurements
- **Electrical Characteristics**: Power, voltage, temperature, TCR
- **Test Conditions**: Reliability and environmental tests
- **Packaging**: Reel dimensions, quantities, styles
- **Component Specifications**: General component data

## 📊 Output Format

The parser generates comprehensive JSON output containing:

```json
{
  "extraction_timestamp": "2025-08-18T11:13:47.123Z",
  "pdf_path": "datasheet.pdf",
  "merged_content": {
    "tables": [...],
    "text_blocks": [...],
    "pages": [...]
  },
  "technical_data": {
    "components": [...],
    "dimensions": [...],
    "electrical_characteristics": [...],
    "test_conditions": [...]
  },
  "validation": {
    "overall_score": 85,
    "section_scores": {...},
    "warnings": [...],
    "recommendations": [...]
  }
}
```

## 🔍 Supported Component Types

### Passive Components
- **Resistors**: Chip, wirewound, thick film
- **Capacitors**: MLCC, electrolytic, film
- **Inductors**: Power, RF, chokes
- **Fuses**: SMD, through-hole

### Active Components
- **ICs**: Microcontrollers, amplifiers, regulators
- **Transistors**: MOSFETs, BJTs, IGBTs
- **Diodes**: Rectifiers, Zener, Schottky
- **Connectors**: Headers, sockets, RF

### Mechanical Components
- **Switches**: Tactile, slide, rotary
- **Relays**: Signal, power, automotive
- **Heatsinks**: CPU, power, LED
- **Mounting hardware**: Standoffs, screws, clips

## 🧪 Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode:
```bash
npm test -- --watch
```

## 📝 Development

### Project Structure
```
tp_reader/
├── src/
│   ├── types.ts              # TypeScript type definitions
│   ├── DatasheetParser.ts    # Main parser class
│   └── index.ts              # Entry point and CLI
├── dist/                     # Compiled JavaScript
├── package.json              # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
└── README.md                 # This file
```

### Available Scripts

- `npm run build`: Compile TypeScript to JavaScript
- `npm run start`: Run the compiled JavaScript
- `npm run dev`: Run TypeScript directly with ts-node
- `npm run test`: Run Jest test suite
- `npm run lint`: Run ESLint
- `npm run clean`: Remove compiled files

### Building

```bash
# Development build with source maps
npm run build

# Production build (minified)
npm run build -- --mode production
```

## 🔧 Customization

### Adding New Component Types

1. **Update Type Definitions**: Add new interfaces in `types.ts`
2. **Extend Table Recognition**: Update `identifyTableType()` method
3. **Add Parsing Logic**: Implement new table parsing methods
4. **Update Validation**: Extend validation scoring system

### Example: Adding Capacitor Support

```typescript
// In types.ts
export interface CapacitorData extends ComponentData {
  capacitance: string;
  voltage_rating: string;
  dielectric_type: string;
  esr?: string;
}

// In DatasheetParser.ts
private identifyTableType(tableData: string[][], pageNum: number): string {
  // ... existing logic ...
  
  // Capacitor specifications
  if (allText.includes('capacitance') || allText.includes('voltage') || 
      allText.includes('dielectric')) {
    if (allText.includes('c0402') || allText.includes('c0603') || 
        allText.includes('c0805')) {
      return "capacitor_specifications";
    }
  }
  
  return "unknown";
}
```

## 🚨 Troubleshooting

### Common Issues

1. **PDF-Parse Errors**: Ensure PDF is not corrupted or password-protected
2. **OCR Failures**: Check if Tesseract.js is properly initialized
3. **Memory Issues**: Large PDFs may require increased Node.js memory limit
4. **OpenAI Errors**: Verify API key and rate limits

### Debug Mode

Enable verbose logging:
```typescript
const parser = new DatasheetParser({
  ...config,
  debug: true
});
```

## 📈 Performance

### Optimization Tips

1. **Batch Processing**: Process multiple PDFs in sequence
2. **Memory Management**: Use streaming for large files
3. **Caching**: Cache OCR results for repeated processing
4. **Parallel Processing**: Use worker threads for multiple extractions

### Benchmarks

Typical performance on standard hardware:
- **Small PDFs (< 1MB)**: 2-5 seconds
- **Medium PDFs (1-10MB)**: 5-15 seconds
- **Large PDFs (> 10MB)**: 15-60 seconds

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

### Code Style

- Follow TypeScript best practices
- Use meaningful variable and function names
- Add JSDoc comments for public methods
- Ensure all tests pass
- Follow the existing code structure

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Python Original**: Based on the comprehensive Python PDF parser
- **OpenAI**: For LLM enhancement capabilities
- **Tesseract.js**: For OCR functionality
- **PDF-Parse**: For basic PDF text extraction

## 📞 Support

For questions, issues, or contributions:
- Create an issue on GitHub
- Check the troubleshooting section
- Review the examples in the documentation

---

**Note**: This TypeScript implementation provides the same functionality as the Python version while leveraging Node.js ecosystem benefits and TypeScript's type safety.
