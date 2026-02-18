"""
Generate Vega-Lite visualizations for all 9 main datasets
Using level_0 pre-calculated data with grey stroke and specified dimensions
"""

import json
import os
from pathlib import Path

# Define paths
BASE_DIR = Path(__file__).parent.parent.parent.parent  # Go up to workspace root
PRE_CALC_DIR = BASE_DIR / "build" / "pre_calculated_unique"
OUTPUT_DIR = BASE_DIR / "data-analysis" / "output" / "original data viz"

# 9 main datasets used in the study (excluding stock_aapl_volume)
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

# Dataset display names
DATASET_LABELS = {
    "stock_aapl_price": "Stock: Apple Price",
    "climate_atl_awnd": "Climate: Atlanta Wind Speed",
    "pedometer_kcal": "Pedometer: Calories",
    "stock_amzn_price": "Stock: Amazon Price",
    "climate_ord_awnd": "Climate: Chicago Wind Speed",
    "pedometer_mile": "Pedometer: Miles",
    "stock_goog_price": "Stock: Google Price",
    "climate_sea_awnd": "Climate: Seattle Wind Speed",
    "pedometer_steps": "Pedometer: Steps"
}

def load_level_0_data(dataset_name):
    """Load level_0 data for a given dataset"""
    # Try asap_aggregator_level_0.json first, then other aggregators
    aggregator_files = [
        "asap_aggregator_level_0.json",
        "bin_average_aggregator_level_0.json",
        "douglas_peucker_aggregator_level_0.json",
        "gaussian_aggregator_level_0.json",
        "topolines_aggregator_level_0.json",
        "uniform_aggregator_level_0.json"
    ]
    
    dataset_dir = PRE_CALC_DIR / dataset_name
    
    for agg_file in aggregator_files:
        file_path = dataset_dir / agg_file
        if file_path.exists():
            with open(file_path, 'r') as f:
                json_data = json.load(f)
                # Extract the "output" field which contains [[x, y], [x, y], ...]
                data = json_data.get('output', [])
                print(f"  ✓ Loaded {agg_file} for {dataset_name} ({len(data)} data points)")
                return data
    
    raise FileNotFoundError(f"No level_0 file found for {dataset_name}")

def create_vegalite_spec(dataset_name, data):
    """Create a Vega-Lite specification for the dataset"""
    
    # Check if data is 2D array [[x, y], ...] or 1D array [y, ...]
    if data and isinstance(data[0], (list, tuple)):
        # 2D format: [[x, y], ...]
        vega_data = [{"x": point[0], "y": point[1]} for point in data]
    else:
        # 1D format: [y, ...] - create x as index
        vega_data = [{"x": i, "y": val} for i, val in enumerate(data)]
    
    spec = {
        "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
        "width": 1000,
        "height": 375,
        "data": {"values": vega_data},
        "mark": {
            "type": "line",
            "color": "grey",
            "strokeWidth": 3,
            "point": False
        },
        "encoding": {
            "x": {
                "field": "x",
                "type": "quantitative",
                "axis": None
            },
            "y": {
                "field": "y",
                "type": "quantitative",
                "axis": None
            }
        },
        "config": {
            "view": {"strokeWidth": 0}
        }
    }
    
    return spec

def create_html_with_vegalite(spec, dataset_name):
    """Create an HTML file with embedded Vega-Lite visualization"""
    
    html_content = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{DATASET_LABELS[dataset_name]}</title>
    <script src="https://cdn.jsdelivr.net/npm/vega@5"></script>
    <script src="https://cdn.jsdelivr.net/npm/vega-lite@5"></script>
    <script src="https://cdn.jsdelivr.net/npm/vega-embed@6"></script>
    <style>
        body {{
            font-family: Arial, sans-serif;
            margin: 20px;
            background-color: #f5f5f5;
        }}
        #vis {{
            background-color: white;
            padding: 20px;
            border-radius: 5px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            display: inline-block;
        }}
    </style>
</head>
<body>
    <div id="vis"></div>
    <script type="text/javascript">
        var spec = {json.dumps(spec, indent=2)};
        vegaEmbed('#vis', spec, {{
            actions: {{
                export: true,
                source: false,
                compiled: false,
                editor: false
            }}
        }});
    </script>
</body>
</html>"""
    
    return html_content

def main():
    print("🎨 Generating Vega-Lite Visualizations")
    print("=" * 80)
    
    # Ensure output directory exists
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"📁 Output directory: {OUTPUT_DIR}")
    print()
    
    generated_files = []
    
    for dataset in DATASETS:
        print(f"📊 Processing: {dataset}")
        try:
            # Load data
            data = load_level_0_data(dataset)
            
            # Create Vega-Lite spec
            spec = create_vegalite_spec(dataset, data)
            
            # Save JSON spec
            json_filename = f"{dataset}_vegalite.json"
            json_path = OUTPUT_DIR / json_filename
            with open(json_path, 'w') as f:
                json.dump(spec, f, indent=2)
            print(f"  ✓ Saved JSON spec: {json_filename}")
            
            # Create and save HTML
            html_content = create_html_with_vegalite(spec, dataset)
            html_filename = f"{dataset}.html"
            html_path = OUTPUT_DIR / html_filename
            with open(html_path, 'w') as f:
                f.write(html_content)
            print(f"  ✓ Saved HTML visualization: {html_filename}")
            
            generated_files.append((dataset, html_filename))
            print()
            
        except Exception as e:
            print(f"  ❌ Error processing {dataset}: {e}")
            print()
    
    print("=" * 80)
    print(f"✅ Generated {len(generated_files)} visualizations")
    print()
    print("📄 Files created:")
    for dataset, filename in generated_files:
        print(f"   • {filename}")
    print()
    print(f"💡 Open the HTML files in a browser to view the charts")

if __name__ == "__main__":
    main()
