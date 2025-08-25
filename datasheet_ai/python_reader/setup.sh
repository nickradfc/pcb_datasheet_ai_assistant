#!/bin/bash

# PDF Parser Setup Script
# This script helps set up the environment for the comprehensive PDF parser

echo "🚀 Setting up PDF Parser Environment"
echo "====================================="

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+ first."
    exit 1
fi

echo "✅ Python 3 found: $(python3 --version)"

# Check if pip is installed
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 is not installed. Please install pip first."
    exit 1
fi

echo "✅ pip3 found: $(pip3 --version)"

# Create virtual environment
echo "📦 Creating virtual environment..."
python3 -m venv pdf_parser_env

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source pdf_parser_env/bin/activate

# Upgrade pip
echo "⬆️  Upgrading pip..."
pip install --upgrade pip

# Install Python dependencies
echo "📚 Installing Python dependencies..."
pip install -r requirements.txt

# Check system dependencies
echo "🔍 Checking system dependencies..."

# Check Java for Tabula
if command -v java &> /dev/null; then
    echo "✅ Java found: $(java -version 2>&1 | head -n 1)"
else
    echo "⚠️  Java not found. Tabula will not work."
    echo "   Install with: brew install openjdk (macOS) or sudo apt-get install default-jre (Ubuntu)"
fi

# Check Ghostscript for Camelot
if command -v gs &> /dev/null; then
    echo "✅ Ghostscript found: $(gs --version)"
else
    echo "⚠️  Ghostscript not found. Camelot will not work."
    echo "   Install with: brew install ghostscript (macOS) or sudo apt-get install ghostscript (Ubuntu)"
fi

# Create results directory
echo "📁 Creating results directory..."
mkdir -p results

# Test basic functionality
echo "🧪 Testing basic functionality..."
python3 -c "
try:
    import fitz
    print('✅ PyMuPDF imported successfully')
except ImportError as e:
    print(f'❌ PyMuPDF import failed: {e}')

try:
    import pdfplumber
    print('✅ PDFPlumber imported successfully')
except ImportError as e:
    print(f'❌ PDFPlumber import failed: {e}')

try:
    import camelot
    print('✅ Camelot imported successfully')
except ImportError as e:
    print(f'❌ Camelot import failed: {e}')

try:
    import tabula
    print('✅ Tabula imported successfully')
except ImportError as e:
    print(f'❌ Tabula import failed: {e}')

try:
    from paddleocr import PaddleOCR
    print('✅ PaddleOCR imported successfully')
except ImportError as e:
    print(f'❌ PaddleOCR import failed: {e}')

try:
    from unstructured.partition.auto import partition
    print('✅ Unstructured imported successfully')
except ImportError as e:
    print(f'❌ Unstructured import failed: {e}')
"

echo ""
echo "🎉 Setup completed!"
echo ""
echo "📚 Next steps:"
echo "1. Activate the virtual environment: source pdf_parser_env/bin/activate"
echo "2. Test the parser: python test_parser.py"
echo "3. Parse a PDF: python pdf_parser.py your_datasheet.pdf"
echo ""
echo "💡 Tips:"
echo "- Set OPENAI_API_KEY environment variable for LLM enhancement"
echo "- Place PDF files in the current directory for testing"
echo "- Check the 'results' directory for output files"
echo ""
echo "🔧 To deactivate virtual environment: deactivate"
