# Latin Square Study Design

This study uses a 3×3 Latin square design to balance condition assignments across participant groups while ensuring no consecutive scenarios from the same data category.

## Overview

- **3 Conditions**: C1 (single algorithm), C2 (multiple algorithms), C3 (C2 + point selection)
- **3 Data Categories**: Stock, Climate, Pedometer (3 datasets each)
- **3 Patterns**: A, B, C (for counterbalancing across participants)
- **9 Main Scenarios**: Each pattern assigns conditions to categories differently
- **Round-Robin Ordering**: No two consecutive scenarios from the same category

## Latin Square Patterns

| Pattern | Stock      | Climate    | Pedometer  |
|---------|------------|------------|------------|
| **A**   | C1 (S1-S3) | C2 (W1-W3) | C3 (P1-P3) |
| **B**   | C2 (S1-S3) | C3 (W1-W3) | C1 (P1-P3) |
| **C**   | C3 (S1-S3) | C1 (W1-W3) | C2 (P1-P3) |

### Dataset Codes
- **Stock**: S1 (AAPL), S2 (AMZN), S3 (GOOG)
- **Climate**: W1 (Atlanta), W2 (Chicago), W3 (Seattle)
- **Pedometer**: P1 (steps), P2 (kcal), P3 (miles)

### Condition Descriptions
- **C1**: Single algorithm baseline - users see one simplification algorithm (randomly selected, different per participant)
- **C2**: Multiple algorithms - users can choose from all algorithms
- **C3**: C2 + point selection - users can also manually select critical points

## C1 Algorithm Randomization

To ensure variety and prevent learning effects, each participant gets a **random selection of 3 algorithms** for their C1 (single algorithm) scenarios:

### How It Works

1. **Random Selection**: When the app loads, 3 algorithms are randomly selected from the 6 available
2. **Session Consistency**: The same 3 algorithms are used throughout the participant's session (stored in sessionStorage)
3. **Cross-Participant Variety**: Each new participant gets a different random combination, even with the same pattern
4. **No Repeats**: Each C1 scenario within a session uses a different algorithm from the 3 selected

### Available Algorithms
1. **ASAP** - Adaptive Smoothing and Aggregation (`asap_aggregator`)
2. **Bin Average** - Simple binning and averaging (`bin_average_aggregator`)
3. **Gaussian Filter** - Smoothing using Gaussian kernel (`gaussian_filter`)
4. **Douglas-Peucker** - Curve simplification (`rdp_downsample`)
5. **Topolines** - Topological Data Analysis (`tda_downsample`)
6. **Uniform** - Evenly-spaced point selection (`uniform_subsample`)

### Example Combinations

Participant A1 (Pattern A) might get: `['gaussian', 'uniform', 'topolines']`  
Participant A2 (Pattern A) might get: `['asap', 'douglas_peucker', 'bin_average']`

This ensures:
- **Maximum variety** across all participants
- **No learning effects** from seeing the same algorithm multiple times
- **Balanced algorithm exposure** across the entire study
- **Every session is unique** even with the same pattern

## Round-Robin Ordering

All patterns maintain round-robin ordering to prevent consecutive scenarios from the same category:

```
Pattern A: S1(C1) → W1(C2) → P1(C3) → S2(C1) → W2(C2) → P2(C3) → S3(C1) → W3(C2) → P3(C3)
Pattern B: S1(C2) → W1(C3) → P1(C1) → S2(C2) → W2(C3) → P2(C1) → S3(C2) → W3(C3) → P3(C1)
Pattern C: S1(C3) → W1(C1) → P1(C2) → S2(C3) → W2(C1) → P2(C2) → S3(C3) → W3(C1) → P3(C2)
```

Legend: `Dataset(Condition)` - e.g., S1(C1) = Stock AAPL with Condition 1

## Usage Instructions

### 1. Set Pattern for Participant Group

Copy `.env.example` to `.env` and set the pattern:

```bash
# For Pattern A (default)
REACT_APP_STUDY_PATTERN=A

# For Pattern B
REACT_APP_STUDY_PATTERN=B

# For Pattern C
REACT_APP_STUDY_PATTERN=C
```

### 2. Restart Development Server

Changes to `.env` require restarting the server:

```bash
npm start
```

### 3. Verify Configuration

Check the browser console for configuration messages:
- `[Study Configuration] Using pattern: A`
- `[Study Configuration] Generated 9 main study scenarios`
- `[Study Configuration] Pattern X - C1 Algorithm Assignments:` - Shows which algorithms are used for each C1 scenario
- `✓ Pattern X C1 algorithm assignments are valid` - Confirms 3 unique algorithms are assigned

## Participant Assignment

Assign participants to patterns using a rotation scheme:

| Participant | Pattern |
|-------------|---------|
| P1, P4, P7  | A       |
| P2, P5, P8  | B       |
| P3, P6, P9  | C       |

This ensures balanced exposure to all condition-category combinations across participants.

## Implementation Details

### Files
- `src/utils/studyConfig.js`: Configuration and scenario generation logic
- `src/AppStudy.js`: Main app imports and uses the configuration
- `.env`: Pattern selection (not committed to git)
- `.env.example`: Template with documentation

### Validation

The configuration includes validation functions:
- `validateRoundRobinOrder()`: Ensures no consecutive same-category scenarios
- `validateAlgorithmAssignments()`: Ensures each session uses 3 unique algorithms for C1
- `getRandomAlgorithms()`: Randomly selects and caches 3 algorithms in sessionStorage
- Console warnings if validation fails

### Scenario Generation

Scenarios are dynamically generated from:
1. Dataset mappings (S1-S3, W1-W3, P1-P3 to actual dataset IDs)
2. Condition configurations (C1, C2, C3 settings)
3. Pattern assignments (which condition for which category)
4. **Random algorithm selection** (3 algorithms randomly chosen per session for C1)
5. Round-robin ordering (alternating categories)
6. Scenario text templates (category and condition-specific descriptions)

## Benefits of This Design

1. **Counterbalancing**: Each condition appears with each data category across patterns
2. **Maximum Algorithm Variety**: Random selection of 3 algorithms per participant ensures no two participants see exactly the same combination (20 possible combinations from 6 algorithms)
3. **No Learning Effects**: Participants don't see the same algorithm twice within their session, preventing algorithm-specific learning
4. **Task Variety**: Round-robin ordering prevents fatigue from similar consecutive tasks
5. **Fairness**: All participants experience same number of scenarios per condition
6. **True Randomization**: Each participant gets a genuinely random experience, even with the same pattern
7. **Session Consistency**: Random selection is cached in sessionStorage for consistent experience within one session
8. **Flexibility**: Easy to modify patterns, datasets, conditions, or available algorithms via configuration
9. **Reproducibility**: All selections are logged in console for analysis
10. **No Server Required**: All configuration is purely client-side using sessionStorage

## For Researchers: Running the Study

### Participant Setup

For each participant, you need to:

1. **Set the Study Pattern**: Assign pattern A, B, or C by setting the `REACT_APP_STUDY_PATTERN` environment variable
   - Create a `.env` file with: `REACT_APP_STUDY_PATTERN=A` (or B, or C)
   - Restart the development server after changing this value

2. **Clear Previous Session**: To ensure each participant gets fresh randomization:
   - **Option 1 (Recommended)**: Use browser's Incognito/Private mode for each participant
   - **Option 2**: Clear sessionStorage between participants:
     - Open browser DevTools (F12)
     - Go to Application/Storage tab → Session Storage
     - Delete the `c1_algorithms` key
     - Refresh the page

3. **Verify Randomization**: Check browser console to see which algorithms were assigned for C1 scenarios

### Recording Data

- The selected algorithms are logged in the browser console on page load
- Record this information along with the participant ID and pattern assignment
- This ensures you know exactly which algorithm combination each participant experienced

### Important Notes

- **Do NOT** clear sessionStorage during a participant's session - this would change their C1 algorithms mid-study
- Each browser tab/window maintains its own sessionStorage, so multiple participants can't run simultaneously in different tabs
- Always use fresh browser sessions (incognito mode) for cleanest data collection
