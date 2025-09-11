# PCB Datasheet AI Assistant

AI-powered PCB component datasheet parser with intelligent content extraction and interactive chat assistance.

## Installation

```bash
npm install
```

## Usage

### Run the Parser
```bash
npm start
```

### Start AI Assistant
```bash
npm run assistant
```

### Development
```bash
npm run dev
npm run type-check
```

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      ExtractionRunner                          │
│                   (Main Orchestrator)                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
                    ▼                   ▼
┌─────────────────────────┐    ┌─────────────────────────┐
│     PDFExtractor        │    │  LLMContentExtractor    │
│   (Raw PDF → Data)      │    │  (Data → LLM Format)    │
│                         │    │                         │
│ • Text extraction       │    │ • Section detection     │
│ • Metadata parsing      │    │ • Content formatting    │
│ • Component summary     │    │ • File saving           │
└─────────────────────────┘    └─────────────────────────┘
                                         │
                                         ▼
                              ┌─────────────────────────┐
                              │    LLM Assistant        │
                              │  (Interactive Chat)     │
                              │                         │
                              │ • Component analysis    │
                              │ • Q&A interface         │
                              │ • Category detection    │
                              └─────────────────────────┘
```

## File Structure & Responsibilities

### Core Application Files
- **`src/runner.ts`** - Main orchestrator that coordinates PDF processing and content extraction pipeline
- **`src/llmAssistant.ts`** - Interactive chat interface that provides AI-powered Q&A functionality for datasheet analysis
- **`src/prompts.ts`** - Centralized prompt templates and system instructions for LLM interactions

### Extraction Components
- **`src/extractors/pdfExtractor.ts`** - Raw PDF processing engine that extracts text, metadata, and component summaries from datasheet PDFs
- **`src/extractors/llmContentExtractor.ts`** - Content formatter that converts extracted PDF data into structured sections optimized for LLM consumption

### Utilities
- **`src/utils/componentCategoryUtils.ts`** - Component classification system that identifies PCB component types and provides category-specific analysis prompts
