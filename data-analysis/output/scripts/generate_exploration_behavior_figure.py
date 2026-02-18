"""
Generate Figure 4: Exploration Behavior by Condition
Creates three separate box plot figures showing:
(a) Slider adjustments per scenario: C1 vs C2 vs C3
(b) Algorithm switches per scenario: C2 vs C3
(c) Point selection frequency: by device (tablet/mobile/smartwatch)

Each figure is saved as both PNG (300 DPI) and PDF (vector)
"""

import json
import pandas as pd
import numpy as np
from pathlib import Path
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend
import matplotlib.pyplot as plt
import seaborn as sns

# Setup paths
BASE_DIR = Path(__file__).resolve().parent.parent.parent.parent
DATA_DIR = BASE_DIR / 'data-analysis' / 'output' / 'user data'
OUTPUT_DIR = BASE_DIR / 'data-analysis' / 'output' / 'results' / 'visualizations'

# Create output directory
OUTPUT_DIR.mkdir(exist_ok=True)

# Set style
sns.set_style("whitegrid")
plt.rcParams['font.size'] = 14
plt.rcParams['axes.labelsize'] = 16
plt.rcParams['axes.titlesize'] = 18
plt.rcParams['xtick.labelsize'] = 14
plt.rcParams['ytick.labelsize'] = 14

def categorize_dataset(dataset_name):
    """Categorize dataset into stock, climate, or pedometer"""
    if dataset_name.startswith('stock_'):
        return 'stock'
    elif dataset_name.startswith('climate_'):
        return 'climate'
    elif dataset_name.startswith('pedometer_'):
        return 'pedometer'
    else:
        return 'unknown'

def load_exploration_data():
    """Load and extract exploration behavior data"""
    json_files = list(DATA_DIR.glob('*.json'))
    
    slider_data = []
    algorithm_switch_data = []
    point_selection_data = []
    
    for json_file in sorted(json_files):
        with open(json_file) as f:
            data = json.load(f)
            
        pid = data.get('prolificId', json_file.stem)
        
        scenarios = data.get('scenarios', {})
        for scenario_key, scenario in scenarios.items():
            # Skip tutorials
            if scenario_key.startswith('T'):
                continue
            
            dataset = scenario.get('dataset', 'unknown')
            dataset_category = categorize_dataset(dataset)
            condition = scenario.get('condition', 'unknown')
            
            for device in ['tablet', 'mobile', 'smartwatch']:
                device_data = scenario.get('deviceData', {}).get(device, {})
                
                # (a) Slider adjustments
                slider_values = device_data.get('sliderValueExplored', [])
                slider_adjustments = len(slider_values)
                
                slider_data.append({
                    'participant_id': pid,
                    'scenario': scenario_key,
                    'dataset_category': dataset_category,
                    'condition': condition,
                    'device': device,
                    'slider_adjustments': slider_adjustments
                })
                
                # (b) Algorithm switches (C2 and C3 only)
                if condition in ['C2', 'C3']:
                    previewed = device_data.get('previewed', [])
                    algorithms_previewed = [p['algorithm'] for p in previewed]
                    # Count unique algorithms explored (excluding 'original')
                    unique_algorithms = set(algorithms_previewed) - {'original'}
                    algorithm_switches = len(unique_algorithms)
                    
                    algorithm_switch_data.append({
                        'participant_id': pid,
                        'scenario': scenario_key,
                        'dataset_category': dataset_category,
                        'condition': condition,
                        'device': device,
                        'algorithm_switches': algorithm_switches
                    })
                
                # (c) Point selection (C3 only)
                if condition == 'C3':
                    point_selection_used = False
                    points_selected = 0
                    
                    iterations = scenario.get('iterations', [])
                    for iteration in iterations:
                        if iteration.get('device') == device:
                            selected_points = iteration.get('selectedPoints', [])
                            if selected_points:
                                points_selected = len(selected_points)
                                point_selection_used = True
                                break
                    
                    point_selection_data.append({
                        'participant_id': pid,
                        'scenario': scenario_key,
                        'dataset_category': dataset_category,
                        'device': device,
                        'used': point_selection_used,
                        'num_points': points_selected
                    })
    
    return (pd.DataFrame(slider_data), 
            pd.DataFrame(algorithm_switch_data), 
            pd.DataFrame(point_selection_data))

def create_exploration_behavior_figure():
    """Create three separate figures showing exploration behavior"""
    
    print("📊 Generating Exploration Behavior Figures")
    print("="*80)
    
    # Load data
    print("\n📁 Loading exploration behavior data...")
    df_slider, df_switches, df_points = load_exploration_data()
    
    # Color scheme - single colors for each type
    condition_color = 'orange'  # Orange for conditions
    device_color = 'steelblue'  # Steel blue for devices
    
    # (a) Slider adjustments per scenario: C1 vs C2 vs C3
    print("\n(a) Creating slider adjustments box plot...")
    
    fig1, ax1 = plt.subplots(1, 1, figsize=(6, 6))
    
    bp1 = ax1.boxplot(
        [df_slider[df_slider['condition'] == c]['slider_adjustments'].values for c in ['C1', 'C2', 'C3']],
        labels=['C1', 'C2', 'C3'],
        patch_artist=True,
        widths=0.6,
        showfliers=True,
        flierprops=dict(marker='o', markerfacecolor='gray', markersize=4, alpha=0.5),
        medianprops=dict(color='red', linewidth=3)
    )
    
    # Color all boxes with same color
    for patch in bp1['boxes']:
        patch.set_facecolor(condition_color)
        patch.set_alpha(0.7)
    
    ax1.set_ylabel('Slider Adjustments', fontsize=24)
    ax1.set_xlabel('Condition', fontsize=24)
    ax1.tick_params(axis='both', labelsize=20)
    ax1.grid(axis='y', alpha=0.3)
    
    # Add sample sizes
    for i, condition in enumerate(['C1', 'C2', 'C3']):
        n = len(df_slider[df_slider['condition'] == condition])
        ax1.text(i+1, ax1.get_ylim()[1], f'n={n}', ha='center', va='bottom', fontsize=20)
    
    plt.tight_layout()
    
    # Save figure (a)
    output_path_a = OUTPUT_DIR / 'exploration_slider_adjustments.png'
    plt.savefig(output_path_a, dpi=300, bbox_inches='tight')
    print(f"✅ Saved figure (a): {output_path_a}")
    
    output_path_a_pdf = OUTPUT_DIR / 'exploration_slider_adjustments.pdf'
    plt.savefig(output_path_a_pdf, format='pdf', bbox_inches='tight')
    print(f"✅ Saved PDF (a): {output_path_a_pdf}")
    
    plt.close()
    
    # (b) Algorithm switches per scenario: C2 vs C3
    print("(b) Creating algorithm switches box plot...")
    
    fig2, ax2 = plt.subplots(1, 1, figsize=(6, 6))
    
    bp2 = ax2.boxplot(
        [df_switches[df_switches['condition'] == c]['algorithm_switches'].values for c in ['C2', 'C3']],
        labels=['C2', 'C3'],
        patch_artist=True,
        widths=0.6,
        showfliers=True,
        flierprops=dict(marker='o', markerfacecolor='gray', markersize=4, alpha=0.5),
        medianprops=dict(color='red', linewidth=3)
    )
    
    # Color all boxes with same color
    for patch in bp2['boxes']:
        patch.set_facecolor(condition_color)
        patch.set_alpha(0.7)
    
    ax2.set_ylabel('Unique Algorithms Explored', fontsize=24)
    ax2.set_xlabel('Condition', fontsize=24)
    ax2.tick_params(axis='both', labelsize=20)
    ax2.grid(axis='y', alpha=0.3)
    
    # Add sample sizes
    for i, condition in enumerate(['C2', 'C3']):
        n = len(df_switches[df_switches['condition'] == condition])
        ax2.text(i+1, ax2.get_ylim()[1], f'n={n}', ha='center', va='bottom', fontsize=20)
    
    plt.tight_layout()
    
    # Save figure (b)
    output_path_b = OUTPUT_DIR / 'exploration_algorithm_switches.png'
    plt.savefig(output_path_b, dpi=300, bbox_inches='tight')
    print(f"✅ Saved figure (b): {output_path_b}")
    
    output_path_b_pdf = OUTPUT_DIR / 'exploration_algorithm_switches.pdf'
    plt.savefig(output_path_b_pdf, format='pdf', bbox_inches='tight')
    print(f"✅ Saved PDF (b): {output_path_b_pdf}")
    
    plt.close()
    
    # (c) Point selection frequency by device
    print("(c) Creating point selection frequency box plot...")
    
    fig3, ax3 = plt.subplots(1, 1, figsize=(6, 6))
    
    # Calculate usage percentage per device
    device_usage = []
    for device in ['tablet', 'mobile', 'smartwatch']:
        df_device = df_points[df_points['device'] == device]
        usage_rate = df_device['used'].mean() * 100
        # Get per-participant usage rates
        participant_usage = df_device.groupby('participant_id')['used'].mean() * 100
        device_usage.append(participant_usage.values)
    
    bp3 = ax3.boxplot(
        device_usage,
        labels=['Tablet', 'Mobile', 'Smartwatch'],
        patch_artist=True,
        widths=0.6,
        showfliers=True,
        flierprops=dict(marker='o', markerfacecolor='gray', markersize=4, alpha=0.5),
        medianprops=dict(color='red', linewidth=3)
    )
    
    # Color all boxes with same color
    for patch in bp3['boxes']:
        patch.set_facecolor(device_color)
        patch.set_alpha(0.7)
    
    ax3.set_ylabel('Point Selection Usage (%)', fontsize=24)
    ax3.set_xlabel('Device', fontsize=24)
    ax3.tick_params(axis='both', labelsize=20)
    ax3.set_ylim(-5, 105)
    ax3.grid(axis='y', alpha=0.3)
    
    # Add sample sizes
    for i, device in enumerate(['tablet', 'mobile', 'smartwatch']):
        n_participants = len(df_points[df_points['device'] == device]['participant_id'].unique())
        ax3.text(i+1, 105, f'n={n_participants}', ha='center', va='bottom', fontsize=20)
    
    plt.tight_layout()
    
    # Save figure (c)
    output_path_c = OUTPUT_DIR / 'exploration_point_selection.png'
    plt.savefig(output_path_c, dpi=300, bbox_inches='tight')
    print(f"✅ Saved figure (c): {output_path_c}")
    
    output_path_c_pdf = OUTPUT_DIR / 'exploration_point_selection.pdf'
    plt.savefig(output_path_c_pdf, format='pdf', bbox_inches='tight')
    print(f"✅ Saved PDF (c): {output_path_c_pdf}")
    
    plt.close()
    
    # Print summary statistics
    print("\n" + "="*80)
    print("SUMMARY STATISTICS")
    print("="*80)
    print("\n✅ Generated 3 separate figures (6 files total: PNG + PDF)")
    
    print("\n(a) Slider Adjustments by Condition:")
    for condition in ['C1', 'C2', 'C3']:
        values = df_slider[df_slider['condition'] == condition]['slider_adjustments']
        print(f"  {condition}: Mean={values.mean():.2f}, Median={values.median():.1f}, "
              f"SD={values.std():.2f}, n={len(values)}")
    
    print("\n(b) Unique Algorithms Explored by Condition (excluding 'original'):")
    for condition in ['C2', 'C3']:
        values = df_switches[df_switches['condition'] == condition]['algorithm_switches']
        print(f"  {condition}: Mean={values.mean():.2f}, Median={values.median():.1f}, "
              f"SD={values.std():.2f}, n={len(values)}")
    
    print("\n(c) Point Selection Usage by Device (C3 only):")
    for device in ['tablet', 'mobile', 'smartwatch']:
        df_device = df_points[df_points['device'] == device]
        usage_rate = df_device['used'].mean() * 100
        n_used = df_device['used'].sum()
        n_total = len(df_device)
        print(f"  {device}: {usage_rate:.1f}% ({n_used}/{n_total} scenarios)")
    
    print("\n" + "="*80)

def create_helpful_setup_figure():
    """Create bar chart showing participant preferences for helpful setup"""
    
    print("\n📊 Generating Helpful Setup Preference Figure")
    print("="*80)
    
    # Load survey data
    RESULTS_DIR = BASE_DIR / 'data-analysis' / 'output' / 'results'
    survey_file = RESULTS_DIR / 'survey-analysis-helpful-setup.csv'
    
    df_survey = pd.read_csv(survey_file)
    
    print(f"\nLoaded survey data: {len(df_survey)} setup types")
    for _, row in df_survey.iterrows():
        print(f"  {row['Setup Type']}: {row['Count']} ({row['Percentage (%)']}%)")
    
    # Create figure
    fig, ax = plt.subplots(1, 1, figsize=(6, 6))
    
    # Map setup types to condition labels
    setup_labels = ['C1', 'C2', 'C3']
    percentages = [30.0, 56.7, 13.3]  # From the CSV
    counts = [9, 17, 4]
    
    # Create bar chart
    bars = ax.bar(setup_labels, percentages, color='orange', alpha=0.7, width=0.6)
    
    # Styling
    ax.set_ylabel('Percentage (%)', fontsize=24)
    ax.set_xlabel('Most Helpful Setup', fontsize=24)
    ax.tick_params(axis='both', labelsize=20)
    ax.set_ylim(0, 70)
    ax.grid(axis='y', alpha=0.3)
    
    # Add percentage labels on top of bars
    for i, (bar, pct, count) in enumerate(zip(bars, percentages, counts)):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height + 2,
                f'{pct:.1f}%\n(n={count})',
                ha='center', va='bottom', fontsize=20, fontweight='bold')
    
    plt.tight_layout()
    
    # Save figure
    output_path = OUTPUT_DIR / 'survey_helpful_setup.png'
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"\n✅ Saved figure: {output_path}")
    
    output_path_pdf = OUTPUT_DIR / 'survey_helpful_setup.pdf'
    plt.savefig(output_path_pdf, format='pdf', bbox_inches='tight')
    print(f"✅ Saved PDF: {output_path_pdf}")
    
    plt.close()
    
    print("\n" + "="*80)
    print("SURVEY RESULTS SUMMARY")
    print("="*80)
    print(f"\nMost helpful setup preferences:")
    print(f"  C2 (Multiple Algorithms): {percentages[1]}% (n={counts[1]})")
    print(f"  C1 (Single Algorithm): {percentages[0]}% (n={counts[0]})")
    print(f"  C3 (Point Selection): {percentages[2]}% (n={counts[2]})")
    print("\n" + "="*80)

if __name__ == "__main__":
    create_exploration_behavior_figure()
    create_helpful_setup_figure()
