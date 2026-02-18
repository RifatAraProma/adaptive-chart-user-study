"""
Generate PDF versions of Vega-Lite visualizations
Requires: pip install vl-convert-python
"""

import json
from pathlib import Path

try:
    import vl_convert as vlc
    HAS_VL_CONVERT = True
except ImportError:
    HAS_VL_CONVERT = False
    print("⚠️  vl-convert-python not found. Installing...")
    import subprocess
    import sys
    subprocess.check_call([sys.executable, "-m", "pip", "install", "vl-convert-python"])
    import vl_convert as vlc
    print("✅ vl-convert-python installed successfully")

# Define paths
BASE_DIR = Path(__file__).parent.parent
VIZ_DIR = BASE_DIR / "original data viz"
PDF_DIR = BASE_DIR / "original data viz" / "pdf"

# 9 main datasets
DATASETS = [
    "stock_aapl_price",
    "climate_atl_awnd",
    "pedometer_kcal",
    "stock_amzn_price",
    "climate_ord_awnd",
    "pedometer_mile",
    "stock_goog_price",
    "climate_sea_awnd",
    "pedometer_steps"
]

def convert_to_pdf(dataset_name):
    """Convert Vega-Lite JSON spec to PDF"""
    
    json_file = VIZ_DIR / f"{dataset_name}_vegalite.json"
    pdf_file = PDF_DIR / f"{dataset_name}.pdf"
    
    if not json_file.exists():
        print(f"  ❌ JSON spec not found: {json_file}")
        return False
    
    try:
        # Load the Vega-Lite spec
        with open(json_file, 'r') as f:
            vl_spec = json.load(f)
        
        # Convert to PDF
        pdf_data = vlc.vegalite_to_pdf(vl_spec)
        
        # Save PDF
        with open(pdf_file, 'wb') as f:
            f.write(pdf_data)
        
        print(f"  ✓ Generated: {pdf_file.name}")
        return True
        
    except Exception as e:
        print(f"  ❌ Error converting {dataset_name}: {e}")
        return False

def main():
    print("📄 Generating PDF versions of Vega-Lite charts")
    print("="*80)
    
    # Create PDF directory
    PDF_DIR.mkdir(exist_ok=True)
    print(f"📁 Output directory: {PDF_DIR}\n")
    
    successful = 0
    failed = 0
    
    for dataset in DATASETS:
        print(f"📊 Processing: {dataset}")
        if convert_to_pdf(dataset):
            successful += 1
        else:
            failed += 1
    
    print("\n" + "="*80)
    print(f"✅ Successfully generated {successful} PDF files")
    if failed > 0:
        print(f"❌ Failed: {failed}")
    print(f"\n📁 PDFs saved to: {PDF_DIR}")

if __name__ == "__main__":
    main()
