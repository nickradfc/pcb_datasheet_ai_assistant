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
