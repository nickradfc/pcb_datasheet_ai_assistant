#!/usr/bin/env python3
"""
Comprehensive PDF Parser for Technical Datasheets
Implements multiple extraction methods for maximum accuracy on complex PDFs like Yageo datasheets
"""

import os
import json
import time
import logging
import re
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Any, Optional, Tuple
import argparse

# Core PDF processing libraries
try:
    import fitz  # PyMuPDF
    import pdfplumber
    import camelot
    import tabula
except ImportError as e:
    print(f"Missing core PDF library: {e}")
    print("Install with: pip install PyMuPDF pdfplumber camelot-py tabula-py")

# OCR and deep learning libraries
try:
    from paddleocr import PaddleOCR
    import cv2
    import numpy as np
except ImportError as e:
    print(f"Missing OCR library: {e}")
    print("Install with: pip install paddlepaddle paddleocr opencv-python numpy")

# Layout analysis and structure
try:
    from unstructured.partition.auto import partition
    from unstructured.documents.elements import Table, Title, NarrativeText
except ImportError as e:
    print(f"Missing unstructured library: {e}")
    print("Install with: pip install unstructured")

# LLM integration
try:
    import openai
except ImportError as e:
    print(f"Missing OpenAI library: {e}")
    print("Install with: pip install openai")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class DatasheetParser:
    """Comprehensive PDF parser for technical datasheets with multiple extraction methods"""
    
    def __init__(self, openai_api_key: Optional[str] = None, results_dir: str = "results"):
        self.openai_api_key = openai_api_key
        self.results_dir = Path(results_dir)
        self.results_dir.mkdir(exist_ok=True)
        
        # Initialize OCR engines
        self.paddle_ocr = None
        try:
            self.paddle_ocr = PaddleOCR(use_textline_orientation=True, lang='en')
            logger.info("PaddleOCR initialized successfully")
        except Exception as e:
            logger.warning(f"PaddleOCR initialization failed: {e}")
        
        # Initialize OpenAI if API key provided
        if self.openai_api_key:
            openai.api_key = self.openai_api_key
            logger.info("OpenAI API configured")
    
    def extract_with_pymupdf(self, pdf_path: str) -> Dict[str, Any]:
        """Extract text and structure using PyMuPDF (fitz)"""
        try:
            doc = fitz.open(pdf_path)
            content = {
                "metadata": doc.metadata,
                "pages": [],
                "tables": [],
                "text_blocks": []
            }
            
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                
                # Extract text blocks with positioning
                text_dict = page.get_text("dict")
                page_content = {
                    "page_number": page_num + 1,
                    "text_blocks": [],
                    "images": [],
                    "tables": []
                }
                
                for block in text_dict["blocks"]:
                    if "lines" in block:
                        text_content = ""
                        for line in block["lines"]:
                            for span in line["spans"]:
                                text_content += span["text"] + " "
                        
                        if text_content.strip():
                            page_content["text_blocks"].append({
                                "text": text_content.strip(),
                                "bbox": block["bbox"],
                                "font": block.get("font", ""),
                                "size": block.get("size", 0)
                            })
                
                content["pages"].append(page_content)
            
            doc.close()
            return content
            
        except Exception as e:
            logger.error(f"PyMuPDF extraction failed: {e}")
            return {"error": str(e)}
    
    def extract_with_pdfplumber(self, pdf_path: str) -> Dict[str, Any]:
        """Extract text and tables using pdfplumber"""
        try:
            with pdfplumber.open(pdf_path) as pdf:
                content = {
                    "metadata": pdf.metadata,
                    "pages": [],
                    "tables": []
                }
                
                for page_num, page in enumerate(pdf.pages):
                    # Extract images safely - only keep serializable data
                    safe_images = []
                    if hasattr(page, 'images') and page.images:
                        for img in page.images:
                            safe_img = {
                                "x0": img.get("x0"),
                                "y0": img.get("y0"),
                                "x1": img.get("x1"),
                                "y1": img.get("y1"),
                                "width": img.get("width"),
                                "height": img.get("height"),
                                "name": img.get("name")
                                # Exclude 'stream' and other non-serializable objects
                            }
                            safe_images.append(safe_img)
                    
                    page_content = {
                        "page_number": page_num + 1,
                        "text": page.extract_text(),
                        "tables": [],
                        "images": safe_images
                    }
                    
                    # Extract tables with enhanced parsing
                    tables = page.extract_tables()
                    for table_num, table in enumerate(tables):
                        if table and any(any(cell for cell in row) for row in table):
                            # Enhanced table parsing for technical datasheets
                            enhanced_table = self._enhance_table_extraction(table, page_num + 1)
                            
                            page_content["tables"].append({
                                "table_number": table_num + 1,
                                "data": table,
                                "enhanced_data": enhanced_table,
                                "bbox": page.find_tables()[table_num].bbox if page.find_tables() else None
                            })
                            content["tables"].append({
                                "page": page_num + 1,
                                "table_number": table_num + 1,
                                "data": table,
                                "enhanced_data": enhanced_table
                            })
                    
                    content["pages"].append(page_content)
                
                return content
                
        except Exception as e:
            logger.error(f"PDFPlumber extraction failed: {e}")
            return {"error": str(e)}
    
    def _enhance_table_extraction(self, table_data: List[List], page_num: int) -> Dict[str, Any]:
        """Enhanced table parsing for technical datasheets"""
        if not table_data or len(table_data) < 2:
            return {}
        
        # Clean and normalize table data
        cleaned_table = []
        for row in table_data:
            cleaned_row = []
            for cell in row:
                if cell is None:
                    cleaned_row.append("")
                else:
                    # Clean up common PDF artifacts
                    cleaned_cell = str(cell).strip()
                    cleaned_cell = cleaned_cell.replace('\n', ' ').replace('\r', ' ')
                    cleaned_cell = ' '.join(cleaned_cell.split())  # Normalize whitespace
                    cleaned_row.append(cleaned_cell)
            cleaned_table.append(cleaned_row)
        
        # Try to identify table type and parse accordingly
        table_type = self._identify_table_type(cleaned_table, page_num)
        
        if table_type == "dimensions":
            return self._parse_dimensions_table(cleaned_table)
        elif table_type == "electrical_characteristics":
            return self._parse_electrical_table(cleaned_table)
        elif table_type == "test_conditions":
            return self._parse_test_conditions_table(cleaned_table)
        elif table_type == "packaging":
            return self._parse_packaging_table(cleaned_table)
        elif table_type == "component_specifications":
            return self._parse_component_specifications_table(cleaned_table)
        else:
            return {"table_type": "unknown", "raw_data": cleaned_table}
    
    def _identify_table_type(self, table_data: List[List], page_num: int) -> str:
        """Identify the type of table based on content and page number"""
        if not table_data:
            return "unknown"
        
        # Convert to lowercase for easier matching
        first_row = ' '.join([str(cell).lower() for cell in table_data[0]])
        second_row = ' '.join([str(cell).lower() for cell in table_data[1]]) if len(table_data) > 1 else ""
        all_text = ' '.join([str(cell).lower() for row in table_data for cell in row])
        
        # Dimensions table - look for dimension-related keywords
        if any(keyword in all_text for keyword in ['l (mm)', 'w (mm)', 'h (mm)', 'length', 'width', 'height', 'dimension']):
            if any(keyword in all_text for keyword in ['rc0075', 'rc0100', 'rc0201', 'rc0402', 'rc0603', 'rc0805', 'rc1206', 'rc1210', 'rc1218', 'rc2010', 'rc2512']):
                return "dimensions"
        
        # Electrical characteristics - look for electrical parameter keywords
        if any(keyword in all_text for keyword in ['power', 'watt', 'voltage', 'temperature', 'tcr', 'coefficient', 'resistance', 'current']):
            if any(keyword in all_text for keyword in ['rc0075', 'rc0100', 'rc0201', 'rc0402', 'rc0603', 'rc0805', 'rc1206', 'rc1210', 'rc1218', 'rc2010', 'rc2512']):
                return "electrical_characteristics"
        
        # Test conditions - look for test-related keywords
        if any(keyword in all_text for keyword in ['test', 'method', 'procedure', 'requirements', 'mil-std', 'iec', 'j-std']):
            return "test_conditions"
        
        # Packaging information - look for packaging-related keywords
        if any(keyword in all_text for keyword in ['packing', 'style', 'reel', 'quantity', 'tape', 'embossed']):
            return "packaging"
        
        # Component specifications - look for component codes
        if any(keyword in all_text for keyword in ['rc0075', 'rc0100', 'rc0201', 'rc0402', 'rc0603', 'rc0805', 'rc1206', 'rc1210', 'rc1218', 'rc2010', 'rc2512']):
            # If it has component codes but doesn't match other categories, it might be a general specs table
            return "component_specifications"
        
        return "unknown"
    
    def _parse_dimensions_table(self, table_data: List[List]) -> Dict[str, Any]:
        """Parse dimensions table for component variants"""
        if len(table_data) < 2:
            return {"error": "Insufficient data for dimensions table"}
        
        # Find header row
        header_row = None
        for i, row in enumerate(table_data):
            if any('type' in str(cell).lower() for cell in row):
                header_row = i
                break
        
        if header_row is None:
            return {"error": "Could not find dimensions table header"}
        
        # Extract headers
        headers = [str(cell).strip() for cell in table_data[header_row]]
        
        # Find key columns
        type_col = None
        l_col = None
        w_col = None
        h_col = None
        
        for i, header in enumerate(headers):
            header_lower = header.lower()
            if 'type' in header_lower:
                type_col = i
            elif 'l' in header_lower and 'mm' in header_lower:
                l_col = i
            elif 'w' in header_lower and 'mm' in header_lower:
                w_col = i
            elif 'h' in header_lower and 'mm' in header_lower:
                h_col = i
        
        # Parse component dimensions
        components = []
        for row_idx in range(header_row + 1, len(table_data)):
            row = table_data[row_idx]
            
            # Check if we have enough columns
            required_cols = [col for col in [type_col, l_col, w_col, h_col] if col is not None]
            if not required_cols or len(row) < max(required_cols) + 1:
                continue
            
            component_type = str(row[type_col]).strip() if type_col is not None and type_col < len(row) else ""
            if not component_type or component_type.lower() in ['', 'type']:
                continue
            
            # Extract dimensions
            l_value = str(row[l_col]).strip() if l_col is not None and l_col < len(row) else ""
            w_value = str(row[w_col]).strip() if w_col is not None and w_col < len(row) else ""
            h_value = str(row[h_col]).strip() if h_col is not None and h_col < len(row) else ""
            
            components.append({
                "type": component_type,
                "length_mm": l_value,
                "width_mm": w_value,
                "height_mm": h_value
            })
        
        return {
            "table_type": "dimensions",
            "components": components,
            "headers": headers
        }
    
    def _parse_electrical_table(self, table_data: List[List]) -> Dict[str, Any]:
        """Parse electrical characteristics table"""
        if len(table_data) < 2:
            return {"error": "Insufficient data for electrical table"}
        
        # Find header row
        header_row = None
        for i, row in enumerate(table_data):
            if any('characteristics' in str(cell).lower() for cell in row):
                header_row = i
                break
        
        if header_row is None:
            return {"error": "Could not find electrical table header"}
        
        # Extract headers
        headers = [str(cell).strip() for cell in table_data[header_row]]
        
        # Find key columns
        char_col = None
        power_col = None
        temp_col = None
        voltage_col = None
        tcr_col = None
        
        for i, header in enumerate(headers):
            header_lower = header.lower()
            if 'characteristics' in header_lower:
                char_col = i
            elif 'power' in header_lower:
                power_col = i
            elif 'temperature' in header_lower:
                temp_col = i
            elif 'voltage' in header_lower:
                voltage_col = i
            elif 'tcr' in header_lower or 'coefficient' in header_lower:
                tcr_col = i
        
        # Parse electrical characteristics
        characteristics = []
        for row_idx in range(header_row + 1, len(table_data)):
            row = table_data[row_idx]
            
            # Check if we have enough columns
            required_cols = [col for col in [char_col, power_col, temp_col, voltage_col, tcr_col] if col is not None]
            if not required_cols or len(row) < max(required_cols) + 1:
                continue
            
            char_type = str(row[char_col]).strip() if char_col is not None and char_col < len(row) else ""
            if not char_type or char_type.lower() in ['', 'characteristics']:
                continue
            
            # Extract values
            power_value = str(row[power_col]).strip() if power_col is not None and power_col < len(row) else ""
            temp_value = str(row[temp_col]).strip() if temp_col is not None and temp_col < len(row) else ""
            voltage_value = str(row[voltage_col]).strip() if voltage_col is not None and voltage_col < len(row) else ""
            tcr_value = str(row[tcr_col]).strip() if tcr_col is not None and tcr_col < len(row) else ""
            
            characteristics.append({
                "type": char_type,
                "power_rating": power_value,
                "temperature_range": temp_value,
                "max_voltage": voltage_value,
                "tcr": tcr_value
            })
        
        return {
            "table_type": "electrical_characteristics",
            "characteristics": characteristics,
            "headers": headers
        }
    
    def _parse_test_conditions_table(self, table_data: List[List]) -> Dict[str, Any]:
        """Parse test conditions and requirements table"""
        if len(table_data) < 2:
            return {"error": "Insufficient data for test conditions table"}
        
        # Find header row
        header_row = None
        for i, row in enumerate(table_data):
            if any('test' in str(cell).lower() for cell in row):
                header_row = i
                break
        
        if header_row is None:
            return {"error": "Could not find test conditions table header"}
        
        # Extract headers
        headers = [str(cell).strip() for cell in table_data[header_row]]
        
        # Find key columns
        test_col = None
        method_col = None
        procedure_col = None
        requirements_col = None
        
        for i, header in enumerate(headers):
            header_lower = header.lower()
            if 'test' in header_lower:
                test_col = i
            elif 'method' in header_lower:
                method_col = i
            elif 'procedure' in header_lower:
                procedure_col = i
            elif 'requirements' in header_lower:
                requirements_col = i
        
        # Parse test conditions
        tests = []
        for row_idx in range(header_row + 1, len(table_data)):
            row = table_data[row_idx]
            
            # Check if we have enough columns
            required_cols = [col for col in [test_col, method_col, procedure_col, requirements_col] if col is not None]
            if not required_cols or len(row) < max(required_cols) + 1:
                continue
            
            test_name = str(row[test_col]).strip() if test_col is not None and test_col < len(row) else ""
            if not test_name or test_name.lower() in ['', 'test']:
                continue
            
            # Extract values
            method_value = str(row[method_col]).strip() if method_col is not None and method_col < len(row) else ""
            procedure_value = str(row[procedure_col]).strip() if procedure_col is not None and procedure_col < len(row) else ""
            requirements_value = str(row[requirements_col]).strip() if requirements_col is not None and requirements_col < len(row) else ""
            
            tests.append({
                "test_name": test_name,
                "test_method": method_value,
                "procedure": procedure_value,
                "requirements": requirements_value
            })
        
        return {
            "table_type": "test_conditions",
            "tests": tests,
            "headers": headers
        }
    
    def _parse_packaging_table(self, table_data: List[List]) -> Dict[str, Any]:
        """Parse packaging and quantity table"""
        if len(table_data) < 2:
            return {"error": "Insufficient data for packaging table"}
        
        # Find header row
        header_row = None
        for i, row in enumerate(table_data):
            if any('packing' in str(cell).lower() for cell in row):
                header_row = i
                break
        
        if header_row is None:
            return {"error": "Could not find packaging table header"}
        
        # Extract headers
        headers = [str(cell).strip() for cell in table_data[header_row]]
        
        # Find key columns
        style_col = None
        reel_col = None
        quantity_col = None
        
        for i, header in enumerate(headers):
            header_lower = header.lower()
            if 'style' in header_lower:
                style_col = i
            elif 'reel' in header_lower:
                reel_col = i
            elif 'quantity' in header_lower:
                quantity_col = i
        
        # Parse packaging information
        packaging = []
        for row_idx in range(header_row + 1, len(table_data)):
            row = table_data[row_idx]
            
            # Check if we have enough columns
            required_cols = [col for col in [style_col, reel_col, quantity_col] if col is not None]
            if not required_cols or len(row) < max(required_cols) + 1:
                continue
            
            style_value = str(row[style_col]).strip() if style_col is not None and style_col < len(row) else ""
            if not style_value or style_value.lower() in ['', 'packing style']:
                continue
            
            # Extract values
            reel_value = str(row[reel_col]).strip() if reel_col is not None and reel_col < len(row) else ""
            quantity_value = str(row[quantity_col]).strip() if quantity_col is not None and quantity_col < len(row) else ""
            
            packaging.append({
                "packing_style": style_value,
                "reel_dimension": reel_value,
                "quantity": quantity_value
            })
        
        return {
            "table_type": "packaging",
            "packaging": packaging,
            "headers": headers
        }
    
    def _parse_component_specifications_table(self, table_data: List[List]) -> Dict[str, Any]:
        """Parse component specifications table"""
        if len(table_data) < 2:
            return {"error": "Insufficient data for component specifications table"}
        
        # Find header row
        header_row = None
        for i, row in enumerate(table_data):
            if any('rc' in str(cell).lower() for cell in row):
                header_row = i
                break
        
        if header_row is None:
            return {"error": "Could not find component specifications table header"}
        
        # Extract headers
        headers = [str(cell).strip() for cell in table_data[header_row]]
        
        # Find key columns
        component_col = None
        power_col = None
        temp_col = None
        voltage_col = None
        resistance_col = None
        tcr_col = None
        
        for i, header in enumerate(headers):
            header_lower = header.lower()
            if 'rc' in header_lower:
                component_col = i
            elif 'power' in header_lower or 'w' in header_lower:
                power_col = i
            elif 'temperature' in header_lower or 'temp' in header_lower:
                temp_col = i
            elif 'voltage' in header_lower or 'v' in header_lower:
                voltage_col = i
            elif 'resistance' in header_lower or 'r' in header_lower:
                resistance_col = i
            elif 'tcr' in header_lower or 'coefficient' in header_lower:
                tcr_col = i
        
        # Parse component specifications
        components = []
        for row_idx in range(header_row + 1, len(table_data)):
            row = table_data[row_idx]
            
            # Check if we have enough columns
            required_cols = [col for col in [component_col, power_col, temp_col, voltage_col, resistance_col, tcr_col] if col is not None]
            if not required_cols or len(row) < max(required_cols) + 1:
                continue
            
            component_type = str(row[component_col]).strip() if component_col is not None and component_col < len(row) else ""
            if not component_type or 'rc' not in component_type.lower():
                continue
            
            # Extract values
            power_value = str(row[power_col]).strip() if power_col is not None and power_col < len(row) else ""
            temp_value = str(row[temp_col]).strip() if temp_col is not None and temp_col < len(row) else ""
            voltage_value = str(row[voltage_col]).strip() if voltage_col is not None and voltage_col < len(row) else ""
            resistance_value = str(row[resistance_col]).strip() if resistance_col is not None and resistance_col < len(row) else ""
            tcr_value = str(row[tcr_col]).strip() if tcr_col is not None and tcr_col < len(row) else ""
            
            components.append({
                "component_type": component_type,
                "power_rating": power_value,
                "temperature_range": temp_value,
                "max_voltage": voltage_value,
                "resistance_range": resistance_value,
                "tcr": tcr_value
            })
        
        return {
            "table_type": "component_specifications",
            "components": components,
            "headers": headers
        }
    
    def _extract_technical_data_from_text(self, results: Dict[str, Any]) -> Dict[str, Any]:
        """Extract technical data from text content when table extraction fails"""
        logger.info("Extracting technical data from text content...")
        
        # Initialize technical data structure
        technical_data = {
            "components": [],
            "dimensions": [],
            "electrical_characteristics": [],
            "test_conditions": [],
            "extraction_method": "text_parsing"
        }
        
        # Get all text content from all methods
        all_text = ""
        for method, result in results.get("method_results", {}).items():
            if isinstance(result, dict) and "pages" in result:
                for page in result.get("pages", []):
                    page_text = page.get("text", "")
                    if page_text:
                        all_text += f"\n--- Page {page.get('page_number', 'N/A')} ---\n{page_text}"
        
        # Extract component specifications
        components = self._extract_component_specs_from_text(all_text)
        technical_data["components"] = components
        
        # Extract dimensions
        dimensions = self._extract_dimensions_from_text(all_text)
        technical_data["dimensions"] = dimensions
        
        # Extract electrical characteristics
        electrical = self._extract_electrical_from_text(all_text)
        technical_data["electrical_characteristics"] = electrical
        
        # Extract test conditions
        tests = self._extract_tests_from_text(all_text)
        technical_data["test_conditions"] = tests
        
        # Add to results
        results["technical_data"] = technical_data
        return results
    
    def _extract_component_specs_from_text(self, text: str) -> List[Dict[str, Any]]:
        """Extract component specifications from text"""
        components = []
        
        # RC component codes
        rc_codes = ['RC0075', 'RC0100', 'RC0201', 'RC0402', 'RC0603', 'RC0805', 'RC1206', 'RC1210', 'RC1218', 'RC2010', 'RC2512']
        
        for code in rc_codes:
            if code in text:
                # Look for power rating near this code
                power_rating = self._find_power_rating_near_code(text, code)
                
                components.append({
                    "component_type": code,
                    "power_rating": power_rating,
                    "found_in_text": True
                })
        
        return components
    
    def _find_power_rating_near_code(self, text: str, code: str) -> str:
        """Find power rating near a component code"""
        # Look for the specific pattern: RCcode=power_rating
        specific_pattern = rf'{code}=([^,\s]+)'
        match = re.search(specific_pattern, text)
        if match:
            return match.group(1)
        
        # Look for power ratings in the vicinity of the component code
        power_patterns = [
            r'1/50W', r'1/32W', r'1/20W', r'1/16W', r'1/10W', r'1/8W', r'1/5W', r'1/4W', r'1/3W', r'1/2W', r'3/4W', r'1W', r'2W', r'3W'
        ]
        
        # Find the position of the component code
        code_pos = text.find(code)
        if code_pos == -1:
            return ""
        
        # Look for power ratings within 200 characters before or after
        search_start = max(0, code_pos - 200)
        search_end = min(len(text), code_pos + 200)
        search_text = text[search_start:search_end]
        
        for pattern in power_patterns:
            match = re.search(pattern, search_text)
            if match:
                return match.group()
        
        return ""
    
    def _extract_dimensions_from_text(self, text: str) -> List[Dict[str, Any]]:
        """Extract dimensions from text content with improved parsing"""
        dimensions = []
        
        import re
        
        # First, try to find the dimensions table structure
        # Look for table headers that indicate dimensions
        table_start = self._find_dimensions_table_start(text)
        if table_start:
            dimensions = self._parse_dimensions_table_structured(text, table_start)
        
        # If structured parsing failed, try pattern-based extraction
        if not dimensions:
            dimensions = self._extract_dimensions_by_pattern(text)
        
        # If still no results, try line-by-line parsing
        if not dimensions:
            dimensions = self._extract_dimensions_line_by_line(text)
        
        # Validate and clean up dimensions
        dimensions = self._validate_dimensions(dimensions)
        
        return dimensions
    
    def _find_dimensions_table_start(self, text: str) -> Optional[int]:
        """Find the start of the dimensions table"""
        # Look for common dimension table headers
        headers = [
            'Dimensions', 'Dimensions (mm)', 'Size', 'Type', 'L (mm)', 'W (mm)', 'H (mm)',
            'Length', 'Width', 'Height', 'Dimensions mm'
        ]
        
        lines = text.split('\n')
        for i, line in enumerate(lines):
            line_lower = line.lower()
            if any(header.lower() in line_lower for header in headers):
                # Check if next few lines contain RC codes
                for j in range(i+1, min(i+5, len(lines))):
                    if any(f'RC{size}' in lines[j] for size in ['0075', '0100', '0201', '0402', '0603', '0805', '1206', '1210', '1218', '2010', '2512']):
                        return i
        return None
    
    def _parse_dimensions_table_structured(self, text: str, table_start: int) -> List[Dict[str, Any]]:
        """Parse dimensions table with proper row-to-size alignment"""
        dimensions = []
        lines = text.split('\n')
        
        # Find the header row
        header_row = table_start
        header_line = lines[header_row]
        
        # Parse headers to find column positions
        headers = self._parse_table_headers(header_line)
        if not headers:
            return []
        
        # Find data rows (look for RC codes)
        data_rows = []
        for i in range(header_row + 1, min(header_row + 20, len(lines))):
            line = lines[i]
            if any(f'RC{size}' in line for size in ['0075', '0100', '0201', '0402', '0603', '0805', '1206', '1210', '1218', '2010', '2512']):
                data_rows.append(i)
        
        # Parse each data row
        for row_idx in data_rows:
            row_line = lines[row_idx]
            dim_data = self._parse_dimension_row(row_line, headers)
            if dim_data:
                dimensions.append(dim_data)
        
        return dimensions
    
    def _parse_table_headers(self, header_line: str) -> Dict[str, int]:
        """Parse table headers to find column positions"""
        headers = {}
        
        # Common dimension column names
        column_patterns = {
            'type': r'(?:Type|Size|Code)',
            'length': r'(?:L|Length).*?mm',
            'width': r'(?:W|Width).*?mm', 
            'height': r'(?:H|Height|T|Thickness).*?mm'
        }
        
        for col_name, pattern in column_patterns.items():
            match = re.search(pattern, header_line, re.IGNORECASE)
            if match:
                headers[col_name] = match.start()
        
        return headers
    
    def _parse_dimension_row(self, row_line: str, headers: Dict[str, int]) -> Optional[Dict[str, Any]]:
        """Parse a single dimension row with proper column alignment"""
        # Extract RC code
        rc_match = re.search(r'(RC\d{4})', row_line)
        if not rc_match:
            return None
        
        code = rc_match.group(1)
        
        # Extract dimension values based on header positions
        dim_data = {"component_type": code}
        
        if 'length' in headers:
            length_val = self._extract_dimension_value(row_line, headers['length'])
            if length_val:
                dim_data["length_mm"] = length_val
        
        if 'width' in headers:
            width_val = self._extract_dimension_value(row_line, headers['width'])
            if width_val:
                dim_data["width_mm"] = width_val
        
        if 'height' in headers:
            height_val = self._extract_dimension_value(row_line, headers['height'])
            if height_val:
                dim_data["height_mm"] = height_val
        
        # Must have at least length and width to be valid
        if len(dim_data) >= 3:
            return dim_data
        
        return None
    
    def _extract_dimension_value(self, line: str, start_pos: int) -> Optional[str]:
        """Extract dimension value from a specific position in the line"""
        # Look for dimension pattern: number ± number
        pattern = r'([\d.]+)\s*±\s*([\d.]+)'
        
        # Search around the header position
        search_start = max(0, start_pos - 50)
        search_end = min(len(line), start_pos + 100)
        search_text = line[search_start:search_end]
        
        match = re.search(pattern, search_text)
        if match:
            return f"{match.group(1)} ± {match.group(2)}"
        
        return None
    
    def _extract_dimensions_by_pattern(self, text: str) -> List[Dict[str, Any]]:
        """Extract dimensions using regex patterns"""
        dimensions = []
        
        # Pattern for RC code followed by dimension values
        # More flexible pattern to handle various formats
        patterns = [
            r'(RC\d{4})\s*([\d.]+)\s*±\s*([\d.]+)\s*([\d.]+)\s*±\s*([\d.]+)\s*([\d.]+)\s*±\s*([\d.]+)',
            r'(RC\d{4})\s*([\d.]+)\s*([\d.]+)\s*([\d.]+)',
            r'(RC\d{4}).*?([\d.]+)\s*±\s*([\d.]+).*?([\d.]+)\s*±\s*([\d.]+).*?([\d.]+)\s*±\s*([\d.]+)'
        ]
        
        for pattern in patterns:
            matches = re.findall(pattern, text)
            for match in matches:
                if len(match) >= 4:
                    code = match[0]
                    if len(match) == 7:  # With tolerances
                        dim_data = {
                            "component_type": code,
                            "length_mm": f"{match[1]} ± {match[2]}",
                            "width_mm": f"{match[3]} ± {match[4]}",
                            "height_mm": f"{match[5]} ± {match[6]}"
                        }
                    else:  # Without tolerances
                        dim_data = {
                            "component_type": code,
                            "length_mm": match[1],
                            "width_mm": match[2],
                            "height_mm": match[3]
                        }
                    dimensions.append(dim_data)
        
        return dimensions
    
    def _extract_dimensions_line_by_line(self, text: str) -> List[Dict[str, Any]]:
        """Extract dimensions by parsing individual lines"""
        dimensions = []
        lines = text.split('\n')
        
        for line in lines:
            if 'RC' in line and ('mm' in line or 'L' in line or 'W' in line):
                dim_data = self._parse_dimension_line(line)
                if dim_data:
                    dimensions.append(dim_data)
        
        return dimensions
    
    def _validate_dimensions(self, dimensions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Validate and clean up extracted dimensions"""
        valid_dimensions = []
        seen_codes = set()
        
        for dim in dimensions:
            code = dim.get("component_type", "")
            if not code or code in seen_codes:
                continue
            
            # Check if dimensions are reasonable (not all identical)
            length = dim.get("length_mm", "")
            width = dim.get("width_mm", "")
            height = dim.get("height_mm", "")
            
            if length and width and height:
                # Basic validation: dimensions should be reasonable for chip resistors
                try:
                    l_val = float(length.split('±')[0].strip())
                    w_val = float(width.split('±')[0].strip())
                    h_val = float(height.split('±')[0].strip())
                    
                    # Validate reasonable ranges for chip resistors
                    if 0.1 <= l_val <= 10.0 and 0.1 <= w_val <= 5.0 and 0.1 <= h_val <= 2.0:
                        valid_dimensions.append(dim)
                        seen_codes.add(code)
                except:
                    continue
        
        return valid_dimensions
    
    def _parse_dimension_line(self, line: str) -> Optional[Dict[str, Any]]:
        """Parse a single line for dimension information"""
        import re
        
        # Look for RC code
        rc_match = re.search(r'(RC\d{4})', line)
        if not rc_match:
            return None
        
        code = rc_match.group(1)
        
        # Look for dimension values
        # Pattern: number ± number (mm)
        dim_pattern = r'([\d.]+)\s*±\s*([\d.]+)\s*mm'
        dim_matches = re.findall(dim_pattern, line)
        
        if len(dim_matches) >= 3:
            return {
                "component_type": code,
                "length_mm": f"{dim_matches[0][0]} ± {dim_matches[0][1]}",
                "width_mm": f"{dim_matches[1][0]} ± {dim_matches[1][1]}",
                "height_mm": f"{dim_matches[2][0]} ± {dim_matches[2][1]}"
            }
        
        return None
    
    def _extract_electrical_from_text(self, text: str) -> List[Dict[str, Any]]:
        """Extract electrical characteristics from text with enhanced parsing"""
        electrical = []
        
        import re
        
        # Extract TCR values with tolerance-based banding
        tcr_data = self._extract_tcr_with_banding(text)
        electrical.extend(tcr_data)
        
        # Extract temperature ranges
        temp_data = self._extract_temperature_ranges(text)
        electrical.extend(temp_data)
        
        # Extract voltage ratings
        voltage_data = self._extract_voltage_ratings(text)
        electrical.extend(voltage_data)
        
        # Extract power ratings by component
        power_data = self._extract_power_ratings_by_component(text)
        electrical.extend(power_data)
        
        # Extract resistance ranges
        resistance_data = self._extract_resistance_ranges(text)
        electrical.extend(resistance_data)
        
        return electrical
    
    def _extract_tcr_with_banding(self, text: str) -> List[Dict[str, Any]]:
        """Extract TCR values with tolerance-based banding"""
        tcr_data = []
        
        # Look for TCR table or specifications
        tcr_patterns = [
            r'TCR.*?(\d+)\s*ppm/°C.*?(\d+)\s*Ω.*?(\d+)\s*Ω',  # TCR value with resistance range
            r'(\d+)\s*ppm/°C.*?(\d+)\s*Ω.*?(\d+)\s*Ω',  # Value with resistance range
            r'Temperature Coefficient.*?(\d+)\s*ppm/°C',  # Direct TCR value
            r'(\d+)\s*ppm/°C.*?tolerance',  # TCR with tolerance reference
        ]
        
        for pattern in tcr_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                if len(match) >= 1:
                    tcr_value = match[0]
                    if len(match) >= 3:
                        # Has resistance range
                        tcr_data.append({
                            "tcr_ppm": tcr_value,
                            "resistance_range_min": match[1],
                            "resistance_range_max": match[2],
                            "found_in_text": True
                        })
                    else:
                        # Just TCR value
                        tcr_data.append({
                            "tcr_ppm": tcr_value,
                            "found_in_text": True
                        })
        
        # Look for tolerance-based TCR bands
        tolerance_tcr_patterns = [
            r'±(\d+)%.*?(\d+)\s*ppm/°C',  # Tolerance with TCR
            r'(\d+)%.*?tolerance.*?(\d+)\s*ppm/°C',  # Tolerance percentage with TCR
        ]
        
        for pattern in tolerance_tcr_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                tolerance, tcr = match
                tcr_data.append({
                    "tolerance_percent": tolerance,
                    "tcr_ppm": tcr,
                    "found_in_text": True
                })
        
        return tcr_data
    
    def _extract_temperature_ranges(self, text: str) -> List[Dict[str, Any]]:
        """Extract temperature ranges from text"""
        temp_data = []
        
        # Look for operating temperature ranges
        temp_patterns = [
            r'Operating Temperature Range.*?(-?\d+).*?(\+?\d+)',
            r'Operating Temperature.*?(-?\d+).*?(\+?\d+)',
            r'Temperature Range.*?(-?\d+).*?(\+?\d+)',
            r'(-?\d+).*?to.*?(\+?\d+).*?°C',
            r'(-?\d+).*?(\+?\d+).*?°C'
        ]
        
        # Filter out component codes and unreasonable temperatures
        def is_valid_temperature(temp_str):
            try:
                temp = int(temp_str)
                # Valid temperature range for electronics: -100°C to +200°C
                return -100 <= temp <= 200
            except:
                return False
        
        # Look for the specific operating temperature ranges mentioned in the datasheet
        specific_patterns = [
            r'RC0402 to RC2512 Range: (-?\d+) to (\+?\d+)',  # -55 to +155
            r'RC0075 to RC0201 Range: (-?\d+) to (\+?\d+)',  # -55 to +125
        ]
        
        for pattern in specific_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                temp_min, temp_max = match
                # Validate temperatures are reasonable
                if is_valid_temperature(temp_min) and is_valid_temperature(temp_max):
                    temp_data.append({
                        "temperature_range": f"{temp_min}°C to {temp_max}°C",
                        "temp_min_c": temp_min,
                        "temp_max_c": temp_max,
                        "found_in_text": True,
                        "component_range": "RC0402-RC2512" if "0402" in pattern else "RC0075-RC0201"
                    })
        
        # Also look for general temperature patterns
        for pattern in temp_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                temp_min, temp_max = match
                # Validate temperatures are reasonable
                if is_valid_temperature(temp_min) and is_valid_temperature(temp_max):
                    # Additional validation: filter out obviously wrong ranges
                    temp_min_int = int(temp_min)
                    temp_max_int = int(temp_max)
                    
                    # Only keep meaningful operating temperature ranges
                    # Filter out ranges that are too small or obviously wrong
                    if (temp_max_int - temp_min_int >= 50 and  # Range should be at least 50°C
                        temp_min_int <= -40 and  # Min should be -40°C or lower for electronics
                        temp_max_int >= 100):    # Max should be 100°C or higher for electronics
                        
                        temp_data.append({
                            "temperature_range": f"{temp_min}°C to {temp_max}°C",
                            "temp_min_c": temp_min,
                            "temp_max_c": temp_max,
                            "found_in_text": True
                        })
        
        return temp_data
    
    def _extract_voltage_ratings(self, text: str) -> List[Dict[str, Any]]:
        """Extract voltage ratings from text"""
        voltage_data = []
        
        # Look for various voltage specifications
        voltage_patterns = [
            r'Maximum Working Voltage.*?(\d+)\s*V',
            r'Max Working Voltage.*?(\d+)\s*V',
            r'Working Voltage.*?(\d+)\s*V',
            r'(\d+)\s*V.*?working voltage',
            r'Maximum Overload Voltage.*?(\d+)\s*V',
            r'Overload Voltage.*?(\d+)\s*V'
        ]
        
        for pattern in voltage_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                voltage = match
                voltage_data.append({
                    "max_voltage": f"{voltage}V",
                    "voltage_type": "working" if "working" in pattern.lower() else "overload",
                    "found_in_text": True
                })
        
        return voltage_data
    
    def _extract_power_ratings_by_component(self, text: str) -> List[Dict[str, Any]]:
        """Extract power ratings for specific components"""
        power_data = []
        
        # RC component codes
        rc_codes = ['RC0075', 'RC0100', 'RC0201', 'RC0402', 'RC0603', 'RC0805', 'RC1206', 'RC1210', 'RC1218', 'RC2010', 'RC2512']
        
        for code in rc_codes:
            if code in text:
                # Look for power rating near this code
                power_rating = self._find_power_rating_near_code(text, code)
                if power_rating:
                    power_data.append({
                        "component_type": code,
                        "power_rating": power_rating,
                        "found_in_text": True
                    })
        
        return power_data
    
    def _extract_resistance_ranges(self, text: str) -> List[Dict[str, Any]]:
        """Extract resistance ranges from text"""
        resistance_data = []
        
        # Look for resistance range specifications
        resistance_patterns = [
            r'Resistance Range.*?(\d+)\s*Ω.*?(\d+)\s*Ω',
            r'(\d+)\s*Ω.*?to.*?(\d+)\s*Ω',
            r'(\d+)\s*Ω.*?(\d+)\s*Ω.*?resistance',
            r'(\d+)\s*mΩ.*?to.*?(\d+)\s*MΩ',
            r'(\d+)\s*MΩ.*?to.*?(\d+)\s*MΩ'
        ]
        
        for pattern in resistance_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                if len(match) >= 2:
                    min_res, max_res = match
                    resistance_data.append({
                        "resistance_range_min": min_res,
                        "resistance_range_max": max_res,
                        "found_in_text": True
                    })
        
        return resistance_data
    
    def _extract_tests_from_text(self, text: str) -> List[Dict[str, Any]]:
        """Extract test conditions from text"""
        tests = []
        
        # Common test names in resistor datasheets
        test_names = [
            'Humidity', 'Leaching', 'Thermal Shock', 'Short Time Overload',
            'Board Flex', 'Bending', 'Resistance to Soldering Heat', 'Solderability'
        ]
        
        for test_name in test_names:
            if test_name in text:
                # Look for test details near the test name
                test_details = self._find_test_details(text, test_name)
                tests.append({
                    "test_name": test_name,
                    "details": test_details,
                    "found_in_text": True
                })
        
        return tests
    
    def _find_test_details(self, text: str, test_name: str) -> str:
        """Find test details near a test name"""
        test_pos = text.find(test_name)
        if test_pos == -1:
            return ""
        
        # Look for details within 100 characters after the test name
        search_start = test_pos
        search_end = min(len(text), test_pos + 100)
        search_text = text[search_start:search_end]
        
        # Extract meaningful text (avoid just whitespace)
        lines = search_text.split('\n')
        details = []
        for line in lines[:3]:  # Take first 3 lines
            line = line.strip()
            if line and len(line) > 5:  # Meaningful content
                details.append(line)
        
        return ' '.join(details)
    
    def _validate_extraction_quality(self, results: Dict[str, Any]) -> Dict[str, Any]:
        """Comprehensive validation and scoring of extraction quality"""
        validation = {
            "validation_timestamp": datetime.now().isoformat(),
            "overall_score": 0,
            "section_scores": {},
            "warnings": [],
            "errors": [],
            "recommendations": []
        }
        
        # Validate dimensions table extraction
        dimensions_score = self._validate_dimensions_extraction(results)
        validation["section_scores"]["dimensions"] = dimensions_score
        
        # Validate electrical characteristics extraction
        electrical_score = self._validate_electrical_extraction(results)
        validation["section_scores"]["electrical_characteristics"] = electrical_score
        
        # Validate test conditions extraction
        test_score = self._validate_test_conditions_extraction(results)
        validation["section_scores"]["test_conditions"] = test_score
        
        # Validate packaging information extraction
        packaging_score = self._validate_packaging_extraction(results)
        validation["section_scores"]["packaging"] = packaging_score
        
        # Calculate overall score
        scores = [dimensions_score, electrical_score, test_score, packaging_score]
        validation["overall_score"] = sum(scores) / len(scores)
        
        # Add warnings and recommendations based on scores
        if validation["overall_score"] < 70:
            validation["warnings"].append("Extraction quality needs improvement")
            validation["recommendations"].append("Review table parsing algorithms")
        elif validation["overall_score"] < 85:
            validation["warnings"].append("Extraction quality is acceptable but could be improved")
            validation["recommendations"].append("Fine-tune table identification")
        else:
            validation["warnings"].append("Extraction quality is good")
        
        # Add specific recommendations for low-scoring sections
        if dimensions_score < 70:
            validation["recommendations"].append("Improve dimensions table parsing - check column identification")
        if electrical_score < 70:
            validation["recommendations"].append("Enhance electrical characteristics extraction - verify parameter mapping")
        if test_score < 70:
            validation["recommendations"].append("Strengthen test conditions parsing - review table structure recognition")
        
        results["validation"] = validation
        return results
    
    def _validate_dimensions_extraction(self, results: Dict[str, Any]) -> int:
        """Validate dimensions table extraction quality"""
        score = 0
        max_score = 100
        
        # Check if dimensions table was found
        dimensions_found = False
        components_extracted = 0
        expected_components = 11  # RC0075 to RC2512
        
        # Check table-based extraction
        for method_result in results.get("method_results", {}).values():
            if isinstance(method_result, dict) and "tables" in method_result:
                for table in method_result["tables"]:
                    if "enhanced_data" in table and table["enhanced_data"].get("table_type") == "dimensions":
                        dimensions_found = True
                        components = table["enhanced_data"].get("components", [])
                        components_extracted = len(components)
                        
                        # Check if dimensions are unique (not all identical)
                        if components_extracted > 1:
                            first_component = components[0]
                            all_identical = True
                            for comp in components[1:]:
                                if (comp.get("length_mm") != first_component.get("length_mm") or
                                    comp.get("width_mm") != first_component.get("width_mm")):
                                    all_identical = False
                                    break
                            
                            if not all_identical:
                                score += 40  # Good: dimensions are unique
                            else:
                                score += 10  # Poor: all dimensions identical
                        else:
                            score += 5  # Very poor: only one component extracted
        
        # Check text-based extraction
        if "technical_data" in results and "dimensions" in results["technical_data"]:
            text_dimensions = results["technical_data"]["dimensions"]
            if text_dimensions:
                dimensions_found = True
                components_extracted = len(text_dimensions)
                
                # Score based on number of components extracted
                if components_extracted >= expected_components:
                    score += 40
                elif components_extracted >= expected_components * 0.8:
                    score += 30
                elif components_extracted >= expected_components * 0.6:
                    score += 20
                elif components_extracted >= expected_components * 0.4:
                    score += 10
                else:
                    score += 0
        
        if dimensions_found:
            score += 20
        else:
            score += 0
        
        return min(score, max_score)
    
    def _validate_electrical_extraction(self, results: Dict[str, Any]) -> int:
        """Validate electrical characteristics extraction quality"""
        score = 0
        max_score = 100
        
        # Check if electrical table was found
        electrical_found = False
        characteristics_extracted = 0
        parameters_complete = 0
        
        # Check table-based extraction
        for method_result in results.get("method_results", {}).values():
            if isinstance(method_result, dict) and "tables" in method_result:
                for table in method_result["tables"]:
                    if "enhanced_data" in table and table["enhanced_data"].get("table_type") == "electrical_characteristics":
                        electrical_found = True
                        characteristics = table["enhanced_data"].get("characteristics", [])
                        characteristics_extracted = len(characteristics)
                        
                        # Check parameter completeness
                        for char in characteristics:
                            params = [char.get("power_rating"), char.get("temperature_range"), 
                                    char.get("max_voltage"), char.get("tcr")]
                            if all(param and param.strip() for param in params):
                                parameters_complete += 1
                        
                        # Score based on parameter completeness
                        if characteristics_extracted > 0:
                            completeness_ratio = parameters_complete / characteristics_extracted
                            if completeness_ratio >= 0.8:
                                score += 50
                            elif completeness_ratio >= 0.6:
                                score += 30
                            elif completeness_ratio >= 0.4:
                                score += 20
                            else:
                                score += 10
        
        # Check text-based extraction
        if "technical_data" in results and "electrical_characteristics" in results["technical_data"]:
            text_electrical = results["technical_data"]["electrical_characteristics"]
            if text_electrical:
                electrical_found = True
                characteristics_extracted = len(text_electrical)
                
                # Score based on number of characteristics extracted
                if characteristics_extracted >= 10:
                    score += 20
                elif characteristics_extracted >= 8:
                    score += 15
                elif characteristics_extracted >= 6:
                    score += 10
                elif characteristics_extracted >= 4:
                    score += 5
                else:
                    score += 0
        
        if electrical_found:
            score += 30
        else:
            score += 0
        
        return min(score, max_score)
    
    def _validate_test_conditions_extraction(self, results: Dict[str, Any]) -> int:
        """Validate test conditions extraction quality"""
        score = 0
        max_score = 100
        
        # Check if test conditions table was found
        tests_found = False
        tests_extracted = 0
        expected_tests = 8  # Typical number of reliability tests
        
        # Check table-based extraction
        for method_result in results.get("method_results", {}).values():
            if isinstance(method_result, dict) and "tables" in method_result:
                for table in method_result["tables"]:
                    if "enhanced_data" in table and table["enhanced_data"].get("table_type") == "test_conditions":
                        tests_found = True
                        tests = table["enhanced_data"].get("tests", [])
                        tests_extracted = len(tests)
                        
                        # Score based on number of tests extracted
                        if tests_extracted >= expected_tests:
                            score += 60
                        elif tests_extracted >= expected_tests * 0.8:
                            score += 45
                        elif tests_extracted >= expected_tests * 0.6:
                            score += 30
                        elif tests_extracted >= expected_tests * 0.4:
                            score += 20
                        else:
                            score += 10
        
        # Check text-based extraction
        if "technical_data" in results and "test_conditions" in results["technical_data"]:
            text_tests = results["technical_data"]["test_conditions"]
            if text_tests:
                tests_found = True
                tests_extracted = len(text_tests)
                
                # Score based on number of tests extracted
                if tests_extracted >= expected_tests:
                    score += 60
                elif tests_extracted >= expected_tests * 0.8:
                    score += 45
                elif tests_extracted >= expected_tests * 0.6:
                    score += 30
                elif tests_extracted >= expected_tests * 0.4:
                    score += 20
                else:
                    score += 10
        
        if tests_found:
            score += 40
        else:
            score += 0
        
        return min(score, max_score)
    
    def _validate_packaging_extraction(self, results: Dict[str, Any]) -> int:
        """Validate packaging information extraction quality"""
        score = 0
        max_score = 100
        
        # Check if packaging table was found
        packaging_found = False
        packaging_info_extracted = 0
        
        for method_result in results.get("method_results", {}).values():
            if isinstance(method_result, dict) and "tables" in method_result:
                for table in method_result["tables"]:
                    if "enhanced_data" in table and table["enhanced_data"].get("table_type") == "packaging":
                        packaging_found = True
                        packaging = table["enhanced_data"].get("packaging", [])
                        packaging_info_extracted = len(packaging)
                        
                        # Score based on packaging information extracted
                        if packaging_info_extracted >= 10:
                            score += 60
                        elif packaging_info_extracted >= 8:
                            score += 45
                        elif packaging_info_extracted >= 6:
                            score += 30
                        elif packaging_info_extracted >= 4:
                            score += 20
                        else:
                            score += 10
        
        if packaging_found:
            score += 40
        else:
            score += 0
        
        return min(score, max_score)
    
    def extract_with_camelot(self, pdf_path: str) -> Dict[str, Any]:
        """Extract tables using Camelot"""
        try:
            tables = camelot.read_pdf(pdf_path, pages='all', flavor='lattice')
            content = {
                "tables": [],
                "accuracy": []
            }
            
            for table_num, table in enumerate(tables):
                table_data = {
                    "table_number": table_num + 1,
                    "page": table.page,
                    "data": table.df.values.tolist(),
                    "accuracy": table.accuracy,
                    "whitespace": table.whitespace
                }
                content["tables"].append(table_data)
                content["accuracy"].append(table.accuracy)
            
            return content
            
        except Exception as e:
            logger.error(f"Camelot extraction failed: {e}")
            return {"error": str(e)}
    
    def extract_with_paddleocr(self, pdf_path: str) -> Dict[str, Any]:
        """Extract text and structure using PaddleOCR"""
        if not self.paddle_ocr:
            return {"error": "PaddleOCR not initialized"}
        
        try:
            # Convert PDF pages to images for OCR
            doc = fitz.open(pdf_path)
            content = {
                "pages": [],
                "tables": [],
                "text_blocks": []
            }
            
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                
                # Convert page to image
                mat = fitz.Matrix(2, 2)  # Higher resolution for better OCR
                pix = page.get_pixmap(matrix=mat)
                img_array = np.frombuffer(pix.samples, dtype=np.uint8).reshape(
                    pix.height, pix.width, pix.n
                )
                
                # Convert to RGB if needed
                if pix.n == 4:  # RGBA
                    img_array = cv2.cvtColor(img_array, cv2.COLOR_RGBA2RGB)
                elif pix.n == 1:  # Grayscale
                    img_array = cv2.cvtColor(img_array, cv2.COLOR_GRAY2RGB)
                
                # OCR the image
                result = self.paddle_ocr.ocr(img_array, cls=True)
                
                page_content = {
                    "page_number": page_num + 1,
                    "text_blocks": [],
                    "tables": []
                }
                
                if result and result[0]:
                    for line in result[0]:
                        if line and len(line) >= 2:
                            bbox, (text, confidence) = line
                            if text.strip() and confidence > 0.5:
                                page_content["text_blocks"].append({
                                    "text": text.strip(),
                                    "bbox": bbox,
                                    "confidence": confidence
                                })
                
                content["pages"].append(page_content)
            
            doc.close()
            return content
            
        except Exception as e:
            logger.error(f"PaddleOCR extraction failed: {e}")
            return {"error": str(e)}
    
    def extract_with_unstructured(self, pdf_path: str) -> Dict[str, Any]:
        """Extract structure using Unstructured library"""
        try:
            # Check if unstructured is available
            try:
                from unstructured.partition.auto import partition
                from unstructured.documents.elements import Table, Title, NarrativeText
            except ImportError:
                return {"error": "Unstructured library not available"}
            
            elements = partition(filename=pdf_path)
            content = {
                "elements": [],
                "tables": [],
                "text_blocks": [],
                "headers": []
            }
            
            for element in elements:
                element_data = {
                    "type": type(element).__name__,
                    "text": str(element),
                    "metadata": getattr(element, 'metadata', {})
                }
                
                if isinstance(element, Table):
                    content["tables"].append(element_data)
                elif isinstance(element, Title):
                    content["headers"].append(element_data)
                elif isinstance(element, NarrativeText):
                    content["text_blocks"].append(element_data)
                
                content["elements"].append(element_data)
            
            return content
            
        except Exception as e:
            logger.error(f"Unstructured extraction failed: {e}")
            return {"error": str(e)}
    
    def extract_with_tabula(self, pdf_path: str) -> Dict[str, Any]:
        """Extract tables using Tabula"""
        try:
            # Check if Java is available
            import subprocess
            try:
                subprocess.run(['java', '-version'], capture_output=True, check=True)
            except (subprocess.CalledProcessError, FileNotFoundError):
                return {"error": "Java runtime not available for Tabula"}
            
            tables = tabula.read_pdf(pdf_path, pages='all')
            content = {
                "tables": []
            }
            
            for table_num, table in enumerate(tables):
                if not table.empty:
                    table_data = {
                        "table_number": table_num + 1,
                        "data": table.values.tolist(),
                        "columns": table.columns.tolist(),
                        "shape": table.shape
                    }
                    content["tables"].append(table_data)
            
            return content
            
        except Exception as e:
            logger.error(f"Tabula extraction failed: {e}")
            return {"error": str(e)}
    
    def _make_json_safe(self, obj):
        """Convert object to JSON-serializable format"""
        if isinstance(obj, dict):
            safe_dict = {}
            for key, value in obj.items():
                try:
                    safe_dict[key] = self._make_json_safe(value)
                except:
                    safe_dict[key] = str(value)
            return safe_dict
        elif isinstance(obj, list):
            safe_list = []
            for item in obj:
                try:
                    safe_list.append(self._make_json_safe(item))
                except:
                    safe_list.append(str(item))
            return safe_list
        elif hasattr(obj, '__dict__'):
            # Handle objects with attributes
            try:
                return self._make_json_safe(obj.__dict__)
            except:
                return str(obj)
        else:
            # Try to serialize directly, fallback to string if it fails
            try:
                json.dumps(obj)
                return obj
            except (TypeError, ValueError):
                return str(obj)

    def merge_extraction_results(self, results: Dict[str, Dict[str, Any]]) -> Dict[str, Any]:
        """Merge results from multiple extraction methods"""
        merged = {
            "extraction_timestamp": datetime.now().isoformat(),
            "pdf_path": results.get("pdf_path", ""),
            "merged_content": {
                "tables": [],
                "text_blocks": [],
                "headers": [],
                "metadata": {},
                "pages": []
            },
            "extraction_methods": list(results.keys()),
            "method_results": results
        }
        
        # Merge tables from different methods and apply enhanced parsing
        all_tables = []
        for method, result in results.items():
            if "tables" in result and isinstance(result["tables"], list):
                for table in result["tables"]:
                    table["source_method"] = method
                    
                    # Apply enhanced parsing to all tables if not already done
                    if "enhanced_data" not in table:
                        # Try to determine page number from table data
                        page_num = table.get("page", 1)
                        if isinstance(page_num, str):
                            try:
                                page_num = int(page_num)
                            except:
                                page_num = 1
                        
                        enhanced_data = self._enhance_table_extraction(table.get("data", []), page_num)
                        table["enhanced_data"] = enhanced_data
                    
                    all_tables.append(table)
        
        # Remove duplicate tables based on content similarity
        unique_tables = []
        for table in all_tables:
            is_duplicate = False
            for existing in unique_tables:
                if self._tables_similar(table, existing):
                    is_duplicate = True
                    break
            if not is_duplicate:
                unique_tables.append(table)
        
        merged["merged_content"]["tables"] = unique_tables
        
        # Merge text blocks
        all_text = []
        for method, result in results.items():
            if "text_blocks" in result and isinstance(result["text_blocks"], list):
                for text_block in result["text_blocks"]:
                    text_block["source_method"] = method
                    all_text.append(text_block)
        
        merged["merged_content"]["text_blocks"] = all_text
        
        # Merge metadata
        for method, result in results.items():
            if "metadata" in result and isinstance(result["metadata"], dict):
                merged["merged_content"]["metadata"].update(result["metadata"])
        
        return merged
    
    def _tables_similar(self, table1: Dict, table2: Dict) -> bool:
        """Check if two tables are similar based on content"""
        try:
            data1 = table1.get("data", [])
            data2 = table2.get("data", [])
            
            if len(data1) != len(data2):
                return False
            
            # Simple similarity check - can be enhanced
            for row1, row2 in zip(data1, data2):
                if len(row1) != len(row2):
                    return False
                for cell1, cell2 in zip(row1, row2):
                    if str(cell1).strip() != str(cell2).strip():
                        return False
            
            return True
        except:
            return False
    
    def enhance_with_llm(self, extracted_data: Dict[str, Any]) -> Dict[str, Any]:
        """Enhance extracted data using OpenAI LLM for semantic structuring"""
        if not self.openai_api_key:
            return extracted_data
        
        try:
            # Prepare prompt for LLM enhancement
            prompt = f"""
            Analyze this technical datasheet data and restructure it into a well-organized format.
            Focus on:
            1. Identifying key specifications and parameters
            2. Organizing data into logical sections
            3. Extracting numerical values and units
            4. Identifying component types and categories
            
            Extracted data:
            {json.dumps(extracted_data, indent=2)}
            
            Return a structured JSON with clear sections for specifications, parameters, and technical details.
            """
            
            response = openai.ChatCompletion.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are a technical datasheet analysis expert. Structure the data logically and extract key technical specifications."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=2000,
                temperature=0.1
            )
            
            enhanced_data = extracted_data.copy()
            enhanced_data["llm_enhancement"] = {
                "timestamp": datetime.now().isoformat(),
                "model": "gpt-4o-mini",
                "enhanced_structure": response.choices[0].message.content
            }
            
            return enhanced_data
            
        except Exception as e:
            logger.error(f"LLM enhancement failed: {e}")
            return extracted_data
    
    def parse_pdf(self, pdf_path: str, use_llm: bool = False) -> Dict[str, Any]:
        """Main method to parse PDF using multiple extraction methods"""
        if not os.path.exists(pdf_path):
            raise FileNotFoundError(f"PDF file not found: {pdf_path}")
        
        logger.info(f"Starting comprehensive PDF parsing: {pdf_path}")
        
        # Run all extraction methods
        results = {
            "pdf_path": pdf_path,
            "pymupdf": self.extract_with_pymupdf(pdf_path),
            "pdfplumber": self.extract_with_pdfplumber(pdf_path),
            "camelot": self.extract_with_camelot(pdf_path),
            "tabula": self.extract_with_tabula(pdf_path),
            "unstructured": self.extract_with_unstructured(pdf_path)
        }
        
        # Add PaddleOCR if available
        if self.paddle_ocr:
            results["paddleocr"] = self.extract_with_paddleocr(pdf_path)
        
        # Merge results
        merged_results = self.merge_extraction_results(results)
        
        # Enhance with LLM if requested
        if use_llm and self.openai_api_key:
            merged_results = self.enhance_with_llm(merged_results)
        
        # Extract technical data from text content
        merged_results = self._extract_technical_data_from_text(merged_results)
        
        # Add comprehensive validation and scoring
        validated_results = self._validate_extraction_quality(merged_results)
        
        # Make results JSON-safe before saving
        safe_results = self._make_json_safe(validated_results)
        
        # Save results
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"extraction_{timestamp}.json"
        output_path = self.results_dir / filename
        
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(safe_results, f, indent=2, ensure_ascii=False)
        
        logger.info(f"Results saved to: {output_path}")
        
        return validated_results

def main():
    """Main function for command-line usage"""
    parser = argparse.ArgumentParser(description="Comprehensive PDF Parser for Technical Datasheets")
    parser.add_argument("pdf_path", help="Path to the PDF file to parse")
    parser.add_argument("--openai-key", help="OpenAI API key for LLM enhancement")
    parser.add_argument("--use-llm", action="store_true", help="Enable LLM enhancement")
    parser.add_argument("--results-dir", default="results", help="Directory to save results")
    
    args = parser.parse_args()
    
    # Initialize parser
    pdf_parser = DatasheetParser(
        openai_api_key=args.openai_key,
        results_dir=args.results_dir
    )
    
    try:
        # Parse PDF
        results = pdf_parser.parse_pdf(args.pdf_path, use_llm=args.use_llm)
        
        # Print summary
        print(f"\n=== PDF Parsing Complete ===")
        print(f"PDF: {args.pdf_path}")
        print(f"Tables extracted: {len(results['merged_content']['tables'])}")
        print(f"Text blocks: {len(results['merged_content']['text_blocks'])}")
        print(f"Methods used: {', '.join(results['extraction_methods'])}")
        
        if args.use_llm and args.openai_key:
            print("✓ LLM enhancement applied")
        
        print(f"\nResults saved to: {args.results_dir}/")
        
    except Exception as e:
        logger.error(f"PDF parsing failed: {e}")
        print(f"Error: {e}")

if __name__ == "__main__":
    main()

