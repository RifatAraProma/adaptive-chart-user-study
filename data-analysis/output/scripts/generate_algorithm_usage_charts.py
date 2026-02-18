"""
Generate Vega-Lite Bar Charts for Algorithm Usage by Dataset Category
Creates visualizations for C2, C3, and Combined conditions
"""

import pandas as pd
import json
from pathlib import Path

# Define paths
BASE_DIR = Path(__file__).parent.parent
RESULTS_DIR = BASE_DIR / "results"
OUTPUT_DIR = RESULTS_DIR / "visualizations"

# Create output directory
OUTPUT_DIR.mkdir(exist_ok=True)

def load_data():
    """Load algorithm preferences data"""
    csv_path = RESULTS_DIR / "algorithm_preferences_by_dataset.csv"
    df = pd.read_csv(csv_path)
    return df

def calculate_max_scale(df):
    """Calculate the maximum scale for C2 and C3 charts"""
    # Get max percentage for C2 and C3
    c2_c3_data = df[df['condition'].isin(['C2', 'C3'])]
    max_percentage = c2_c3_data['percentage'].max()
    
    # Round up to nearest 5 for cleaner scale
    import math
    max_scale = math.ceil(max_percentage / 5) * 5
    
    return max_scale

def rename_algorithms(data):
    """Rename algorithms to match publication names"""
    algorithm_mapping = {
        'bin_average': 'PAA',
        'uniform': 'Uniform-Subsample',
        'douglas_peucker': 'Douglas-Peucker',
        'topolines': 'Topolines',
        'asap': 'ASAP',
        'gaussian': 'Gaussian',
        'original': 'Original'
    }
    
    data_copy = data.copy()
    data_copy['algorithm'] = data_copy['algorithm'].map(algorithm_mapping).fillna(data_copy['algorithm'])
    return data_copy

def create_vegalite_spec(data, condition_label, max_scale=None):
    """Create Vega-Lite specification for grouped bar chart"""
    
    # Determine if we should use fixed scale (for C2 and C3)
    use_fixed_scale = condition_label in ['C2', 'C3'] and max_scale is not None
    
    y_encoding = {
        "field": "percentage",
        "type": "quantitative",
        "axis": {
            "title": "Percentage (%)",
            "titleFontSize": 20,
            "grid": False,
            "labelFontSize": 28
        }
    }
    
    # Add fixed scale for C2 and C3
    if use_fixed_scale:
        y_encoding["scale"] = {"domain": [0, max_scale]}
    
    spec = {
        "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
        "width": 600,
        "height": 400,
        "layer": [
            {
                "data": {"values": data},
                "mark": {
                    "type": "bar"
                },
                "encoding": {
                    "x": {
                        "field": "algorithm",
                        "type": "nominal",
                        "axis": {
                            "title": None,
                            "labelAngle": -45,
                            "labelFontSize": 20,
                            "grid": False,
                            "labelPadding": 5
                        },
                        "sort": ["ASAP", "Douglas-Peucker", "Gaussian", "PAA", "Topolines", "Uniform-Subsample", "Original"]
                    },
                    "y": y_encoding,
                    "xOffset": {
                        "field": "dataset_category",
                        "type": "nominal",
                        "sort": ["stock", "climate", "pedometer"]
                    },
                    "color": {
                        "field": "dataset_category",
                        "type": "nominal",
                        "scale": {
                            "domain": ["stock", "climate", "pedometer"],
                            "range": ["#1b9e77", "#e7298a", "#e6ab02"]
                        },
                        "legend": None
                    }
                }
            },
            {
                "mark": {
                    "type": "rule",
                    "strokeDash": [5, 5],
                    "color": "black",
                    "strokeWidth": 2
                },
                "encoding": {
                    "x": {"datum": 5.5}
                }
            }
        ],
        "config": {
            "view": {"strokeWidth": 0},
            "axis": {"grid": False}
        }
    }
    
    return spec

def create_legend_spec():
    """Create standalone legend specification"""
    
    spec = {
        "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
        "width": 400,
        "height": 60,
        "data": {
            "values": [
                {"category": "stock", "value": 1},
                {"category": "climate", "value": 1},
                {"category": "pedometer", "value": 1}
            ]
        },
        "mark": {
            "type": "point",
            "size": 0
        },
        "encoding": {
            "color": {
                "field": "category",
                "type": "nominal",
                "scale": {
                    "domain": ["stock", "climate", "pedometer"],
                    "range": ["#1b9e77", "#e7298a", "#e6ab02"]
                },
                "legend": {
                    "title": None,
                    "orient": "top",
                    "labelFontSize": 18,
                    "symbolSize": 300,
                    "symbolStrokeWidth": 2,
                    "direction": "horizontal"
                }
            }
        },
        "config": {
            "view": {"strokeWidth": 0},
            "axis": False
        }
    }
    
    return spec

def create_html(spec, filename, condition_label):
    """Create HTML file with embedded Vega-Lite visualization"""
    
    html_content = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Algorithm Usage by Dataset Category - {condition_label}</title>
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
    print("📊 Generating Algorithm Usage Bar Charts")
    print("="*80)
    
    # Load data
    print("\n📁 Loading data...")
    df = load_data()
    
    # Calculate max scale for C2 and C3
    max_scale = calculate_max_scale(df)
    print(f"📏 Using scale 0-{max_scale}% for C2 and C3 charts")
    
    # Create combined data
    df_combined = df.copy()
    # For combined, we need to recalculate percentages
    combined_data = df.groupby(['dataset_category', 'algorithm'])['count'].sum().reset_index()
    category_totals = df.groupby('dataset_category')['count'].sum()
    combined_data['percentage'] = combined_data.apply(
        lambda row: (row['count'] / category_totals[row['dataset_category']] * 100), 
        axis=1
    )
    combined_data['percentage'] = combined_data['percentage'].round(1)
    
    conditions = [
        ('C2', df[df['condition'] == 'C2'], 'C2'),
        ('C3', df[df['condition'] == 'C3'], 'C3'),
        ('Combined', combined_data, 'C2+C3')
    ]
    
    generated_files = []
    
    for condition_key, data, condition_label in conditions:
        print(f"\n📊 Generating chart for: {condition_label}")
        
        # Rename algorithms
        data_renamed = rename_algorithms(data)
        
        # Convert to list of dicts for Vega-Lite
        vega_data = data_renamed[['algorithm', 'dataset_category', 'percentage']].to_dict('records')
        
        # Create Vega-Lite spec (use max_scale for C2 and C3 only)
        if condition_label in ['C2', 'C3']:
            spec = create_vegalite_spec(vega_data, condition_label, max_scale)
        else:
            spec = create_vegalite_spec(vega_data, condition_label)
        
        # Save JSON spec
        json_filename = f"algorithm_usage_{condition_key.lower()}.json"
        json_path = OUTPUT_DIR / json_filename
        with open(json_path, 'w') as f:
            json.dump(spec, f, indent=2)
        print(f"  ✓ Saved JSON spec: {json_filename}")
        
        # Create and save HTML
        html_content = create_html(spec, json_filename, condition_label)
        html_filename = f"algorithm_usage_{condition_key.lower()}.html"
        html_path = OUTPUT_DIR / html_filename
        with open(html_path, 'w') as f:
            f.write(html_content)
        print(f"  ✓ Saved HTML: {html_filename}")
        
        generated_files.append(html_filename)
    
    # Generate standalone legend
    print(f"\n🎨 Generating standalone legend")
    legend_spec = create_legend_spec()
    
    # Save legend JSON
    legend_json_path = OUTPUT_DIR / "dataset_legend.json"
    with open(legend_json_path, 'w') as f:
        json.dump(legend_spec, f, indent=2)
    print(f"  ✓ Saved JSON spec: dataset_legend.json")
    
    # Save legend HTML
    legend_html = create_html(legend_spec, "dataset_legend.json", "Dataset Categories Legend")
    legend_html_path = OUTPUT_DIR / "dataset_legend.html"
    with open(legend_html_path, 'w') as f:
        f.write(legend_html)
    print(f"  ✓ Saved HTML: dataset_legend.html")
    
    generated_files.append("dataset_legend.html")
    
    print("\n" + "="*80)
    print(f"✅ Generated {len(generated_files)} visualizations")
    print(f"\n📁 Files saved to: {OUTPUT_DIR}")
    print("\n📋 Generated files:")
    for filename in generated_files:
        print(f"   • {filename}")

if __name__ == "__main__":
    main()
