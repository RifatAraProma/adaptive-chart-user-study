// Data loading utilities for pre-computed results
// Maps study algorithms to their file naming patterns

// Algorithm configuration for the 6 study algorithms
export const ALGORITHM_CONFIG = {
  asap: {
    label: 'ASAP',
    description: 'Adaptive Smoothing and Aggregation of Perceptual features',
    filePrefix: 'asap',
    type: 'aggregator'
  },
  bin_average: {
    label: 'Bin Average',
    description: 'Simple binning and averaging for downsampling',
    filePrefix: 'bin_average',
    type: 'aggregator'
  },
  gaussian: {
    label: 'Gaussian Filter',
    description: 'Smoothing using Gaussian kernel',
    filePrefix: 'gaussian',
    type: 'filter'
  },
  douglas_peucker: {
    label: 'Douglas-Peucker',
    description: 'Ramer-Douglas-Peucker curve simplification',
    filePrefix: 'rdp',
    type: 'downsample'
  },
  topolines: {
    label: 'Topolines',
    description: 'Topological Data Analysis based downsampling',
    filePrefix: 'tda',
    type: 'downsample'
  },
  uniform: {
    label: 'Uniform Subsample',
    description: 'Evenly-spaced point selection',
    filePrefix: 'uniform_subsample',
    type: '' // No type in filename - just uniform_subsample_level_X.json
  }
};

// Study algorithms (only these 6)
export const STUDY_ALGORITHMS = Object.keys(ALGORITHM_CONFIG);

// Display size configurations
export const DISPLAY_SIZES = {
  tablet: {
    label: 'Tablet',
    width: 1000,
    height: 375,
    icon: 'tablet'
  },
  mobile: {
    label: 'Mobile',
    width: 488,
    height: 183,
    icon: 'phone_iphone'
  },
  smartwatch: {
    label: 'Smartwatch',
    width: 211,
    height: 79,
    icon: 'watch'
  }
};

// Dataset configurations
// NOTE: maxLevel is the maximum level number for pre_calculated_unique files
// If you change the number of files per dataset, update these maxLevel values!
// 
// Dataset Anonymization:
// - 'label': Anonymous name shown to users in frontend (e.g., "Stock Price A")
// - 'realName': Actual dataset name for backend logging and analysis
// - Dataset keys (e.g., 'stock_aapl_price') are used in logs to preserve real identity
export const DATASETS = {
  // Tutorial dataset
  stock_aapl_volume: {
    label: 'Stock Volume',
    realName: 'Apple Stock Volume',
    path: '/pre_calculated_unique/stock_aapl_volume',
    description: 'Tutorial dataset - Stock trading volume',
    type: 'stock',
    maxLevel: 21  // 22 files (0-21)
  },
  // Main study datasets
  stock_aapl_price: {
    label: 'Stock Price A',
    realName: 'Apple Stock Price',
    path: '/pre_calculated_unique/stock_aapl_price',
    description: 'Historical stock price data',
    type: 'stock',
    maxLevel: 28  // 29 files (0-28)
  },
  climate_atl_awnd: {
    label: 'Wind Speed A',
    realName: 'Atlanta Wind Speed',
    path: '/pre_calculated_unique/climate_atl_awnd',
    description: 'Wind speed measurements from climate data',
    type: 'climate',
    maxLevel: 33  // 34 files (0-33)
  },
  stock_amzn_price: {
    label: 'Stock Price B',
    realName: 'Amazon Stock Price',
    path: '/pre_calculated_unique/stock_amzn_price',
    description: 'Historical stock price data',
    type: 'stock',
    maxLevel: 23  // 24 files (0-23)
  },
  climate_ord_awnd: {
    label: 'Wind Speed B',
    realName: 'Chicago Wind Speed',
    path: '/pre_calculated_unique/climate_ord_awnd',
    description: 'Wind speed measurements from climate data',
    type: 'climate',
    maxLevel: 32  // 33 files (0-32)
  },
  stock_goog_price: {
    label: 'Stock Price C',
    realName: 'Google Stock Price',
    path: '/pre_calculated_unique/stock_goog_price',
    description: 'Historical stock price data',
    type: 'stock',
    maxLevel: 29  // 30 files (0-29)
  },
  climate_sea_awnd: {
    label: 'Wind Speed C',
    realName: 'Seattle Wind Speed',
    path: '/pre_calculated_unique/climate_sea_awnd',
    description: 'Wind speed measurements from climate data',
    type: 'climate',
    maxLevel: 33  // 34 files (0-33)
  },
  stock_msft_price: {
    label: 'Stock Price D',
    realName: 'Microsoft Stock Price',
    path: '/pre_calculated_unique/stock_msft_price',
    description: 'Historical stock price data',
    type: 'stock',
    maxLevel: 31  // 32 files (0-31)
  },
  pedometer_steps: {
    label: 'Step Count',
    realName: 'Pedometer Steps',
    path: '/pre_calculated_unique/pedometer_steps',
    description: 'Daily step count data',
    type: 'pedometer',
    maxLevel: 11  // 12 files (0-11)
  },
  pedometer_kcal: {
    label: 'Calorie Burn',
    realName: 'Pedometer Calories',
    path: '/pre_calculated_unique/pedometer_kcal',
    description: 'Calorie burn data',
    type: 'pedometer',
    maxLevel: 12  // 13 files (0-12)
  },
  pedometer_mile: {
    label: 'Distance Traveled',
    realName: 'Pedometer Miles',
    path: '/pre_calculated_unique/pedometer_mile',
    description: 'Distance traveled data',
    type: 'pedometer',
    maxLevel: 12  // 13 files (0-12)
  },
  pedometer_moderate: {
    label: 'Activity Duration',
    realName: 'Pedometer Moderate Activity',
    path: '/pre_calculated_unique/pedometer_moderate',
    description: 'Moderate activity minutes',
    type: 'pedometer',
    maxLevel: 12  // 13 files (0-12)
  }
};

/**
 * Get the algorithm type based on the algorithm key
 * @param {string} algorithmKey - Algorithm key
 * @returns {string} Type: 'aggregator', 'filter', 'downsample', or 'level'
 */
export function getAlgorithmType(algorithmKey) {
  const config = ALGORITHM_CONFIG[algorithmKey];
  if (!config) return 'level';
  
  // Return the type which corresponds to the file suffix
  return config.type;
}

/**
 * Load original dataset (level 0)
 * @param {string} datasetId - Dataset identifier
 * @returns {Promise<Object>} Full JSON object with output array and metadata
 */
export async function loadOriginalData(datasetId) {
  try {
    const dataset = DATASETS[datasetId];
    if (!dataset) {
      throw new Error(`Unknown dataset: ${datasetId}`);
    }
    
    // Load level 0 from any algorithm (they all have the same original data)
    const response = await fetch(`${dataset.path}/asap_aggregator_level_0.json`);
    if (!response.ok) {
      throw new Error(`Failed to load original data: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error loading original data:', error);
    throw error;
  }
}

/**
 * Load pre-computed algorithm result for a specific level
 * @param {string} datasetId - Dataset identifier (e.g., 'stock_aapl_price')
 * @param {string} algorithmKey - Algorithm key from ALGORITHM_CONFIG
 * @param {number} level - Aggregation level (0-100, integer)
 * @returns {Promise<Object>} Full JSON object with output, pae, features, feature_preservation
 */
export async function loadPreComputedResult(datasetId, algorithmKey, level) {
  try {
    const dataset = DATASETS[datasetId];
    if (!dataset) {
      throw new Error(`Unknown dataset: ${datasetId}`);
    }
    
    const algorithmConfig = ALGORITHM_CONFIG[algorithmKey];
    if (!algorithmConfig) {
      throw new Error(`Algorithm not available in study: ${algorithmKey}`);
    }
    
    // Ensure level is an integer between 0 and 100
    const clampedLevel = Math.max(0, Math.min(100, Math.round(level)));
    
    // Construct filename based on actual file structure
    // Pattern: {algorithm}_{type}_level_{level}.json OR {algorithm}_level_{level}.json (if type is empty)
    const typeSegment = algorithmConfig.type ? `_${algorithmConfig.type}` : '';
    const filename = `${algorithmConfig.filePrefix}${typeSegment}_level_${clampedLevel}.json`;
    const filepath = `${dataset.path}/${filename}`;
    
    const response = await fetch(filepath);
    if (!response.ok) {
      throw new Error(`Failed to load: ${filepath} (${response.status} ${response.statusText})`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error loading pre-computed result:', error);
    throw error;
  }
}

/**
 * Get maximum level for a dataset
 * @param {string} datasetId
 * @returns {number} Maximum level number available
 */
export function getMaxLevelForDataset(datasetId) {
  const dataset = DATASETS[datasetId];
  return dataset?.maxLevel || 100; // fallback to 100 if not specified
}

/**
 * Get available smoothing levels for a dataset/algorithm combination
 * @param {string} datasetId
 * @param {string} algorithm
 * @returns {Array<number>} Array of aggregation levels
 */
export function getAvailableLevels(maxLevel = 100) {
  // Levels 0 through maxLevel (inclusive)
  return Array.from({ length: maxLevel + 1 }, (_, i) => i);
}

/**
 * Convert output array from JSON to chart-ready format
 * @param {Array} outputArray - Array from JSON (can be [x,y] pairs or just y values)
 * @returns {Array<Object>} Array of {x, y, index} objects for charting
 */
export function formatOutputForChart(outputArray) {
  if (!Array.isArray(outputArray)) {
    console.warn('formatOutputForChart received non-array:', outputArray);
    return [];
  }
  
  // Check if it's an array of [x, y] pairs or just y values
  if (outputArray.length > 0 && Array.isArray(outputArray[0])) {
    // It's [x, y] pairs
    return outputArray.map((pair, index) => ({
      x: pair[0],
      y: pair[1],
      index: index
    }));
  } else {
    // It's just y values
    return outputArray.map((value, index) => ({
      x: index,
      y: value,
      index: index
    }));
  }
}

/**
 * Extract badge data from JSON result
 * Maps feature_preservation fields to badge display
 * @param {Object} jsonData - Full JSON result object
 * @returns {Object} Badge data with pae and preservation metrics
 */
export function extractBadgeData(jsonData) {
  if (!jsonData) return {};
  
  const badges = {
    pae: jsonData.pae || 0
  };
  
  // Extract preservation metrics from feature_preservation object
  if (jsonData.feature_preservation) {
    const fp = jsonData.feature_preservation;
    
    // Map preservation metrics
    if (fp.trend !== undefined) badges.trendPreservation = fp.trend;
    if (fp.extrema !== undefined) badges.peakBottleneck = fp.extrema;
    if (fp.roughness !== undefined) badges.roughness = fp.roughness;
    if (fp.periodicity !== undefined) badges.periodicity = fp.periodicity;
    if (fp.slope !== undefined) badges.slopePreservation = fp.slope;
  }
  
  return badges;
}

/**
 * Get display configuration by key
 * @param {string} displayKey - 'tablet', 'mobile', or 'smartwatch'
 * @returns {Object} Display configuration
 */
export function getDisplayConfig(displayKey) {
  return DISPLAY_SIZES[displayKey] || DISPLAY_SIZES.tablet;
}
