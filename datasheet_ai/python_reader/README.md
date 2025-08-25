# Comprehensive PDF Parser for Technical Datasheets

A powerful, all-in-one PDF parsing solution designed specifically for technical datasheets like Yageo PCB component datasheets. This parser implements multiple extraction methods for maximum accuracy and outputs structured JSON data.

## Features

### 🔍 Multiple Extraction Methods
- **PyMuPDF (fitz)**: High-quality text and structure extraction
- **PDFPlumber**: Precise table and text extraction
- **Camelot**: Advanced table extraction with accuracy metrics
- **Tabula**: Java-based table extraction
- **PaddleOCR**: Deep learning OCR for scanned/image-based content
- **Unstructured**: Layout analysis and semantic structure detection

### 🧠 LLM Enhancement (Optional)
- OpenAI GPT-4o-mini integration for semantic structuring
- Automatic technical specification identification
- Logical data organization and categorization

### 📊 Output Format
- Structured JSON with timestamped filenames
- Merged results from all extraction methods
- Duplicate detection and removal
- Comprehensive metadata preservation

## Installation

### Prerequisites
- Python 3.8+
- Java Runtime Environment (JRE) for Tabula
- Ghostscript for Camelot

### Install Dependencies
```bash
pip install -r requirements.txt
```

### System Dependencies (macOS)
```bash
# Install Java for Tabula
brew install openjdk

# Install Ghostscript for Camelot
brew install ghostscript
```

### System Dependencies (Ubuntu/Debian)
```bash
# Install Java for Tabula
sudo apt-get install default-jre

# Install Ghostscript for Camelot
sudo apt-get install ghostscript
```

## Usage

### Basic Usage
```bash
python pdf_parser.py path/to/your/datasheet.pdf
```

### With LLM Enhancement
```bash
python pdf_parser.py path/to/your/datasheet.pdf --use-llm --openai-key YOUR_API_KEY
```

### Custom Results Directory
```bash
python pdf_parser.py path/to/your/datasheet.pdf --results-dir custom_results
```

### Command Line Options
- `pdf_path`: Path to the PDF file to parse
- `--openai-key`: OpenAI API key for LLM enhancement
- `--use-llm`: Enable LLM enhancement (requires API key)
- `--results-dir`: Directory to save results (default: "results")


🏗️ Overall Architecture

This is a multi-method PDF extraction system that combines several different approaches to maximize accuracy when parsing complex technical documents.
Think of it like having multiple specialists working on the same problem — each with their own strengths.

🔧 Core Components
1. Class Structure
class DatasheetParser:
    """Comprehensive PDF parser for technical datasheets with multiple extraction methods"""


The main class that orchestrates all the extraction methods and provides a unified interface.

2. Multiple Extraction Methods

The parser uses 6 different extraction techniques:

Method	Purpose	Best For
PyMuPDF (fitz)	Text blocks with positioning	Structured text extraction
PDFPlumber	Tables and text	Table-heavy documents
Camelot	Complex table structures	Professional tables
Tabula	Simple table extraction	Basic tabular data
PaddleOCR	Image-based text extraction	Scanned PDFs
Unstructured	Layout analysis	Complex document structures
🔑 Key Features
Enhanced Table Parsing
def _enhance_table_extraction(self, table_data: List[List], page_num: int) -> Dict[str, Any]:
    """Enhanced table parsing for technical datasheets"""


This method:

Identifies table types (dimensions, electrical characteristics, test conditions)

Applies specialized parsing for each table type

Handles common PDF artifacts and formatting issues

Table Type Identification
def _identify_table_type(self, table_data: List[List], page_num: int) -> str:
    """Identify the type of table based on content and page number"""


Automatically detects what kind of technical data a table contains by looking for:

Dimensions: L (mm), W (mm), H (mm) keywords

Electrical: power, voltage, temperature, TCR keywords

Test Conditions: test, method, procedure keywords

Component Specs: RC component codes

Text-Based Fallback Extraction
def _extract_technical_data_from_text(self, results: Dict[str, Any]) -> Dict[str, Any]:
    """Extract technical data from text content when table extraction fails"""


When table parsing fails, this extracts technical data directly from text using:

Regex patterns for specific data types

Context-aware searching around component codes

Multiple fallback strategies

⚙️ How It Works
Step 1: Multi-Method Extraction
def parse_pdf(self, pdf_path: str, use_llm: bool = False) -> Dict[str, Any]:
    # Run all extraction methods in parallel
    results = {
        "pdf_path": pdf_path,
        "pymupdf": self.extract_with_pymupdf(pdf_path),
        "pdfplumber": self.extract_with_pdfplumber(pdf_path),
        "camelot": self.extract_with_camelot(pdf_path),
        # ... more methods
    }

Step 2: Result Merging
def merge_extraction_results(self, results: Dict[str, Dict[str, Any]]) -> Dict[str, Any]:
    # Combine results from all methods
    # Remove duplicates
    # Apply enhanced parsing

Step 3: Technical Data Extraction
# Extract technical data from text content
merged_results = self._extract_technical_data_from_text(merged_results)

Step 4: Quality Validation
def _validate_extraction_quality(self, results: Dict[str, Any]) -> Dict[str, Any]:
    # Score each section (dimensions, electrical, tests, packaging)
    # Provide warnings and recommendations
    # Calculate overall accuracy score

📈 Validation System

The parser includes a sophisticated scoring system that evaluates:

Dimensions: Number of correctly extracted component dimensions

Electrical: Completeness of electrical characteristics (TCR, voltage, temperature)

Test Conditions: Number of reliability tests captured

Packaging: Packaging information extraction quality

Each section gets a score from 0–100, and an overall score is calculated.

🚀 Advanced Features
LLM Enhancement
def enhance_with_llm(self, extracted_data: Dict[str, Any]) -> Dict[str, Any]:
    """Enhance extracted data using OpenAI LLM for semantic structuring"""


Uses GPT-4o-mini to:

Restructure extracted data logically

Identify key specifications

Organize data into meaningful sections

JSON Safety
def _make_json_safe(self, obj):
    """Convert object to JSON-serializable format"""


Handles complex PDF objects that can't be directly serialized to JSON.

🎯 Use Case: Yageo Datasheet

For the Yageo RC_L series resistor datasheet, this parser:

Extracts all 11 component variants (RC0075 to RC2512)

Captures dimensions with proper tolerances (e.g., 1.00 ± 0.05 mm)

Identifies electrical characteristics (power ratings, TCR values)

Extracts test conditions (Humidity, Leaching, Board Flex, etc.)

Provides validation scores to assess extraction quality

🔧 Configuration Options
# Initialize with OpenAI API for LLM enhancement
pdf_parser = DatasheetParser(
    openai_api_key="your-api-key",
    results_dir="custom_results_folder"
)

# Parse with or without LLM enhancement
results = pdf_parser.parse_pdf("datasheet.pdf", use_llm=True)

📦 Output Structure

The parser generates comprehensive JSON files containing:

Raw extracted data from each method

Enhanced/parsed data with identified table types

Technical specifications extracted from text

Quality validation scores and recommendations

Metadata about the extraction process

💡 Why This Approach Works

Redundancy: Multiple methods catch what others miss

Specialization: Each method excels at different data types

Fallback: Text-based extraction when table parsing fails

Validation: Quality scoring helps identify issues

Flexibility: Can handle various PDF formats and structures

This parser is essentially a Swiss Army knife for technical datasheets, combining the best of multiple extraction approaches to achieve maximum accuracy on complex documents like the Yageo resistor datasheet.