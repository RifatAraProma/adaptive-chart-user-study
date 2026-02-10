// Latin Square Study Configuration
// This file defines the study patterns and generates scenario orders
//
// Key Features:
// - Latin square design with 3 patterns (A, B, C) for counterbalancing
// - Round-robin ordering: no consecutive scenarios from same category
// - C1 Algorithm Randomization: Each participant gets 3 randomly selected algorithms
//   * Random selection happens once per session (stored in sessionStorage)
//   * Even participants with the same pattern get different algorithm combinations
//   * Ensures variety and prevents learning effects across participants
// - All configuration is client-side (no server required)
//
// To change pattern: Set REACT_APP_STUDY_PATTERN=A|B|C in .env file

// Dataset mappings
export const DATASET_MAPPINGS = {
  // Stock datasets
  S1: 'stock_aapl_price',
  S2: 'stock_amzn_price',
  S3: 'stock_goog_price',
  // Climate/Wind datasets
  W1: 'climate_atl_awnd',
  W2: 'climate_ord_awnd',
  W3: 'climate_sea_awnd',
  // Pedometer datasets
  P1: 'pedometer_kcal',
  P2: 'pedometer_mile',
  P3: 'pedometer_steps'
};

// Dataset categories for round-robin ordering
export const DATASET_CATEGORIES = {
  stock_aapl_price: 'stock',
  stock_amzn_price: 'stock',
  stock_goog_price: 'stock',
  climate_atl_awnd: 'climate',
  climate_ord_awnd: 'climate',
  climate_sea_awnd: 'climate',
  pedometer_kcal: 'pedometer',
  pedometer_mile: 'pedometer',
  pedometer_steps: 'pedometer'
};

// Available algorithms for C1 (match file prefixes in pre_calculated_unique)
const AVAILABLE_ALGORITHMS = [
  'asap',              // asap_aggregator_level_X.json
  'bin_average',       // bin_average_aggregator_level_X.json
  'gaussian',          // gaussian_filter_level_X.json
  'douglas_peucker',   // rdp_downsample_level_X.json
  'topolines',         // tda_downsample_level_X.json
  'uniform'            // uniform_subsample_level_X.json
];

/**
 * Randomly select 3 different algorithms from the available 6
 * Uses sessionStorage to maintain consistency within a session
 * Each new session/participant gets a different random selection
 * @returns {Array} Array of 3 algorithm keys
 */
function getRandomAlgorithms() {
  // Check if we already have a selection for this session
  const stored = sessionStorage.getItem('c1_algorithms');
  if (stored) {
    return JSON.parse(stored);
  }
  
  // Create a shuffled copy of available algorithms
  const shuffled = [...AVAILABLE_ALGORITHMS];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  // Take first 3
  const selected = shuffled.slice(0, 3);
  
  // Store in sessionStorage for consistency
  sessionStorage.setItem('c1_algorithms', JSON.stringify(selected));
  
  console.log('[Study Config] Randomly selected C1 algorithms:', selected);
  return selected;
}

/**
 * Generate algorithm assignments for C1 scenarios in a pattern
 * Each C1 scenario gets a different algorithm from the random selection
 * @param {string} patternKey - Pattern identifier (A, B, or C)
 * @returns {Object} Mapping of dataset codes to algorithm keys
 */
function generateAlgorithmAssignments(patternKey) {
  const pattern = PATTERNS[patternKey];
  const randomAlgorithms = getRandomAlgorithms();
  
  // Find which datasets have C1 condition in this pattern
  const c1Datasets = Object.entries(pattern)
    .filter(([_, condition]) => condition === 'C1')
    .map(([dataset, _]) => dataset);
  
  // Assign the 3 random algorithms to the 3 C1 scenarios
  const assignments = {};
  c1Datasets.forEach((dataset, index) => {
    assignments[dataset] = randomAlgorithms[index];
  });
  
  return assignments;
}

// Condition definitions
export const CONDITIONS = {
  C1: {
    label: 'Single Algorithm',
    description: 'Single simplification method with level slider',
    singleAlgorithm: true,
    enablePointSelection: false
    // algorithmKey is determined per scenario in generateStudyScenarios()
  },
  C2: {
    label: 'Multiple Algorithms',
    description: 'Multiple simplification methods with level slider',
    singleAlgorithm: false,
    enablePointSelection: false
  },
  C3: {
    label: 'Multiple Algorithms + Point Selection',
    description: 'Multiple simplification methods with manual point selection',
    singleAlgorithm: false,
    enablePointSelection: true
  }
};

// Latin Square Patterns
// Each pattern maps datasets to conditions ensuring balance
export const PATTERNS = {
  A: {
    S1: 'C1', S2: 'C2', S3: 'C3',
    W1: 'C2', W2: 'C3', W3: 'C1',
    P1: 'C3', P2: 'C1', P3: 'C2'
  },
  B: {
    S1: 'C2', S2: 'C3', S3: 'C1',
    W1: 'C3', W2: 'C1', W3: 'C2',
    P1: 'C1', P2: 'C2', P3: 'C3'
  },
  C: {
    S1: 'C3', S2: 'C1', S3: 'C2',
    W1: 'C1', W2: 'C2', W3: 'C3',
    P1: 'C2', P2: 'C3', P3: 'C1'
  }
};

/**
 * Generate round-robin ordering of datasets
 * Ensures no two consecutive datasets are from the same category
 * @returns {Array} Array of dataset codes in round-robin order
 */
function generateRoundRobinOrder() {
  // Group datasets by category
  const stock = ['S1', 'S2', 'S3'];
  const climate = ['W1', 'W2', 'W3'];
  const pedometer = ['P1', 'P2', 'P3'];
  
  // Create round-robin order: alternating categories
  const order = [];
  const categories = [stock, climate, pedometer];
  let categoryIndex = 0;
  
  // Use indices to track which item to take from each category
  const indices = [0, 0, 0];
  
  // Generate 9 scenarios by round-robin through categories
  for (let i = 0; i < 9; i++) {
    const category = categories[categoryIndex];
    const itemIndex = indices[categoryIndex];
    
    if (itemIndex < category.length) {
      order.push(category[itemIndex]);
      indices[categoryIndex]++;
    }
    
    // Move to next category (wrap around)
    categoryIndex = (categoryIndex + 1) % 3;
  }
  
  return order;
}

/**
 * Get scenario text template based on condition and dataset category
 * @param {string} condition - Condition code (C1, C2, C3)
 * @param {string} datasetCategory - Dataset category (stock, climate, pedometer)
 * @returns {string} Scenario description
 */
function getScenarioText(condition, datasetCategory) {
  const baseTexts = {
    stock: {
      C1: "You are designing a dashboard for tracking stock price data. Your task is to create a simplified chart using the provided simplification method. Adjust the level to find the best balance between clarity and detail for viewing across tablet, mobile, and smartwatch displays.",
      C2: "You are designing a dashboard for analyzing stock price trends. Your goal is to reduce visual clutter while preserving important price movements. Review multiple simplification options, select the one that best maintains the key patterns, and create an adaptable chart for all device sizes.",
      C3: "You are designing a dashboard for stock market analysis. Your goal is to simplify the price chart while preserving critical data points. You can choose from multiple simplification methods and manually select important peaks or valleys to ensure they are preserved. Create an adaptable chart that maintains these patterns across all device sizes."
    },
    climate: {
      C1: "You are designing a dashboard for tracking wind speed measurements. Your task is to create a simplified chart using the provided simplification method. Adjust the level to find the best balance between clarity and detail for viewing across tablet, mobile, and smartwatch displays.",
      C2: "You are designing a dashboard for analyzing climate data. Your goal is to reduce visual clutter while preserving important wind speed patterns and trends. Review multiple simplification options, select the one that best maintains periodic patterns, and create an adaptable chart for all device sizes.",
      C3: "You are designing a dashboard for climate monitoring. Your goal is to simplify wind speed data while preserving critical measurements. You can choose from multiple simplification methods and manually select important data points to ensure key weather events are preserved. Create an adaptable chart that maintains these patterns across all device sizes."
    },
    pedometer: {
      C1: "You are designing a dashboard for tracking daily activity data. Your task is to create a simplified chart using the provided simplification method. Adjust the level to find the best balance between clarity and detail for viewing across tablet, mobile, and smartwatch displays.",
      C2: "You are designing a dashboard for analyzing personal activity metrics. Your goal is to reduce visual clutter while preserving important patterns in the measurements. Review multiple simplification options, select the one that best maintains activity trends, and create an adaptable chart for all device sizes.",
      C3: "You are designing a dashboard for fitness tracking. Your goal is to simplify activity data while preserving critical data points. You can choose from multiple simplification methods and manually select important peaks to ensure significant activity events are preserved. Create an adaptable chart that maintains these patterns across all device sizes."
    }
  };
  
  return baseTexts[datasetCategory]?.[condition] || "Complete this scenario by creating an adaptable chart.";
}

/**
 * Generate study scenarios based on selected pattern
 * @param {string} patternKey - Pattern identifier (A, B, or C)
 * @returns {Object} Scenario configuration object
 */
export function generateStudyScenarios(patternKey = 'A') {
  const pattern = PATTERNS[patternKey];
  
  if (!pattern) {
    throw new Error(`Invalid pattern: ${patternKey}. Must be A, B, or C.`);
  }
  
  // Generate random algorithm assignments for this session
  const algorithmAssignments = generateAlgorithmAssignments(patternKey);
  
  // Validate algorithm assignments
  const algorithms = Object.values(algorithmAssignments);
  const uniqueAlgorithms = new Set(algorithms);
  if (uniqueAlgorithms.size !== 3) {
    console.error(`Pattern ${patternKey} does not have 3 unique algorithms for C1. Found: ${[...uniqueAlgorithms].join(', ')}`);
  }
  
  // Generate round-robin order
  const datasetOrder = generateRoundRobinOrder();
  
  // Build scenarios object
  const scenarios = {};
  
  datasetOrder.forEach((datasetCode, index) => {
    const scenarioNumber = index + 1;
    const conditionCode = pattern[datasetCode];
    const datasetId = DATASET_MAPPINGS[datasetCode];
    const condition = CONDITIONS[conditionCode];
    const category = DATASET_CATEGORIES[datasetId];
    
    // For C1 scenarios, get the specific algorithm for this dataset
    const algorithmKey = conditionCode === 'C1' 
      ? algorithmAssignments[datasetCode]
      : undefined;
    
    scenarios[scenarioNumber] = {
      number: scenarioNumber,
      dataset: datasetId,
      datasetCode: datasetCode,
      condition: conditionCode,
      text: getScenarioText(conditionCode, category),
      singleAlgorithm: condition.singleAlgorithm,
      algorithmKey: algorithmKey,
      enablePointSelection: condition.enablePointSelection,
      isTutorial: false
    };
  });
  
  // Log C1 algorithm assignments for debugging
  const c1Scenarios = Object.values(scenarios).filter(s => s.condition === 'C1');
  console.log(`[Study Config] Pattern ${patternKey} - C1 Algorithm Assignments:`, 
    c1Scenarios.map(s => ({ 
      scenario: s.number, 
      dataset: s.datasetCode, 
      algorithm: s.algorithmKey 
    }))
  );
  
  return scenarios;
}

/**
 * Get study configuration summary
 * @param {string} patternKey - Pattern identifier (A, B, or C)
 * @returns {Object} Study configuration summary
 */
export function getStudyConfigSummary(patternKey = 'A') {
  const pattern = PATTERNS[patternKey];
  const datasetOrder = generateRoundRobinOrder();
  
  return {
    pattern: patternKey,
    order: datasetOrder,
    assignments: datasetOrder.map(code => {
      const condition = pattern[code];
      const assignment = {
        dataset: code,
        condition: condition,
        datasetId: DATASET_MAPPINGS[code]
      };
      
      // Add algorithm info for C1 scenarios
      if (condition === 'C1') {
        const algorithmAssignments = generateAlgorithmAssignments(patternKey);
        assignment.algorithm = algorithmAssignments[code];
      }
      
      return assignment;
    }),
    totalScenarios: datasetOrder.length,
    c1Algorithms: (() => {
      const algorithmAssignments = generateAlgorithmAssignments(patternKey);
      return Object.entries(pattern)
        .filter(([_, cond]) => cond === 'C1')
        .map(([dataset, _]) => ({
          dataset,
          algorithm: algorithmAssignments[dataset]
        }));
    })()
  };
}

/**
 * Validate that no two consecutive scenarios are from same category
 * @param {Array} order - Array of dataset codes
 * @returns {boolean} True if valid, false otherwise
 */
export function validateRoundRobinOrder(order) {
  for (let i = 0; i < order.length - 1; i++) {
    const currentDataset = DATASET_MAPPINGS[order[i]];
    const nextDataset = DATASET_MAPPINGS[order[i + 1]];
    const currentCategory = DATASET_CATEGORIES[currentDataset];
    const nextCategory = DATASET_CATEGORIES[nextDataset];
    
    if (currentCategory === nextCategory) {
      console.error(`Invalid order: ${order[i]} and ${order[i + 1]} are both ${currentCategory}`);
      return false;
    }
  }
  return true;
}

/**
 * Validate that each pattern uses 3 different algorithms for C1 scenarios
 * @param {Object} algorithmAssignments - Algorithm assignments for C1 scenarios
 * @param {string} patternKey - Pattern identifier (A, B, or C)
 * @returns {boolean} True if valid, false otherwise
 */
function validateAlgorithmAssignments(algorithmAssignments, patternKey) {
  const algorithms = Object.values(algorithmAssignments);
  const uniqueAlgorithms = new Set(algorithms);
  
  if (uniqueAlgorithms.size !== 3) {
    console.error(`Pattern ${patternKey} does not have 3 unique algorithms for C1. Found: ${[...uniqueAlgorithms].join(', ')}`);
    return false;
  }
  
  console.log(`✓ Pattern ${patternKey} C1 algorithm assignments are valid: ${algorithms.join(', ')}`);
  return true;
}

// Export the selected pattern (can be changed here or via environment variable)
export const SELECTED_PATTERN = process.env.REACT_APP_STUDY_PATTERN || 'A';

// Log study configuration on module load (for debugging)
if (process.env.NODE_ENV === 'development') {
  console.log('Study Configuration:', getStudyConfigSummary(SELECTED_PATTERN));
  console.log('Round-robin validation:', validateRoundRobinOrder(generateRoundRobinOrder()));
}
