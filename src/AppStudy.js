// Redesigned App.js for user evaluation study
// No backend dependencies - uses pre-computed data only
import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Grid,
  Typography,
  Slider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Paper,
  CircularProgress,
  Alert,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  IconButton,
  Snackbar
} from "@mui/material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TabletIcon from '@mui/icons-material/Tablet';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import WatchIcon from '@mui/icons-material/Watch';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import "./App.css";

// Import utility functions
import {
  ALGORITHM_CONFIG,
  STUDY_ALGORITHMS,
  DISPLAY_SIZES,
  DATASETS,
  loadOriginalData,
  loadPreComputedResult,
  getMaxLevelForDataset,
  getAvailableLevels,
  formatOutputForChart,
  getDisplayConfig
} from "./utils/dataLoader";
import { generateStudyScenarios, SELECTED_PATTERN } from "./utils/studyConfig";

// Import components
import ScenarioDisplay from "./components/ScenarioDisplay";
import DisplaySelector from "./components/DisplaySelector";
import Chart from "./components/Chart";
import InteractiveChart from "./components/InteractiveChart";
import BrushSelectionTool from "./components/BrushSelectionTool";
import InteractiveBrushChart from "./components/InteractiveBrushChart";
import EraseChart from "./components/EraseChart";
import InteractiveResizeChart from "./components/InteractiveResizeChart";
import Joyride, { STATUS, EVENTS } from 'react-joyride';
import { getTutorialSteps, joyrideStyles } from './utils/tutorialSteps';
import PostStudySurvey from './components/PostStudySurvey';
import IntroductionPage from './components/IntroductionPage';
import ConsentForm from './components/ConsentForm';
import DemographicsPage from './components/DemographicsPage';

// Scenario definitions
// Tutorial scenarios (T1-T3) introduce all features
// Main study scenarios are generated based on Latin square pattern
const TUTORIAL_SCENARIOS = {
  // === TUTORIAL SCENARIOS ===
  // Tutorial 1: Single algorithm baseline
  'T1': {
    number: 'T1',
    isTutorial: true,
    dataset: 'stock_aapl_volume',
    text: "TUTORIAL: Welcome! You are designing a dashboard for analyzing stock trading volume. Your task is to create a simplified chart that works across tablet, mobile, and smartwatch displays. Use the slider to adjust the simplification level and preview the result on different devices. When satisfied, click 'Finalize' to apply your choice.",
    enablePointSelection: false,
    singleAlgorithm: true,
    algorithmKey: 'asap'
  },
  // Tutorial 2: All algorithms
  'T2': {
    number: 'T2',
    isTutorial: true,
    dataset: 'stock_aapl_volume',
    text: "TUTORIAL: Now you'll see multiple simplification options. Each uses a different approach to simplify data. Click on any suggestion to preview it, adjust the slider to change simplification level, and click 'Finalize' when you find the best option for your needs.",
    enablePointSelection: false
  },
  // Tutorial 3: Point selection (FINAL TUTORIAL)
  'T3': {
    number: 'T3',
    isTutorial: true,
    dataset: 'stock_aapl_volume',
    text: "TUTORIAL: Sometimes the simplification process might miss important data points. Click 'Select Points' to manually add critical peaks or valleys. Use the brush tool to select regions, then click 'Submit Selection' to ensure these points are preserved in the output. This is the final tutorial!",
    enablePointSelection: true
  },
};

// Generate main study scenarios based on selected pattern
const MAIN_STUDY_SCENARIOS = generateStudyScenarios(SELECTED_PATTERN);

// Log selected pattern for debugging
console.log(`[Study Configuration] Using pattern: ${SELECTED_PATTERN}`);
console.log(`[Study Configuration] Generated ${Object.keys(MAIN_STUDY_SCENARIOS).length} main study scenarios`);

// Merge tutorial and main study scenarios
const SCENARIOS = {
  ...TUTORIAL_SCENARIOS,
  ...MAIN_STUDY_SCENARIOS
};

// Define explicit scenario order (tutorials first, then main study)
const SCENARIO_ORDER = ['T1', 'T2', 'T3', ...Object.keys(MAIN_STUDY_SCENARIOS).sort((a, b) => Number(a) - Number(b))];
console.log(`[Study Configuration] Scenario order:`, SCENARIO_ORDER);

const App = () => {
  // === STATE MANAGEMENT ===
  
  // Study flow state
  const [studyPhase, setStudyPhase] = useState('introduction'); // 'introduction' | 'consent' | 'demographics' | 'study' | 'survey' | 'finished'
  const [prolificId, setProlificId] = useState('');
  const [demographicsData, setDemographicsData] = useState(null);
  
  // Scenario and dataset
  const [currentScenario, setCurrentScenario] = useState('T1');
  const [expandedDevice, setExpandedDevice] = useState(null);
  const [currentDataset, setCurrentDataset] = useState('stock_aapl_price');
  const [originalData, setOriginalData] = useState(null);
  
  // Study completion state
  const [showSurvey, setShowSurvey] = useState(false);
  const [showFinished, setShowFinished] = useState(false);
  const [surveyResponses, setSurveyResponses] = useState(null);
  const [showCopySnackbar, setShowCopySnackbar] = useState(false);
  
  // Point selection per device
  const [selectedPointsByDevice, setSelectedPointsByDevice] = useState({
    tablet: [],
    mobile: [],
    smartwatch: []
  });
  const [pointSelectionMode, setPointSelectionMode] = useState({
    tablet: false,
    mobile: false,
    smartwatch: false
  });
  const [selectionToolMode, setSelectionToolMode] = useState({
    tablet: 'point',
    mobile: 'point',
    smartwatch: 'point'
  });
  
  // Display selection
  const [targetDisplay, setTargetDisplay] = useState('tablet'); // Default to tablet
  
  // Slider level for suggestions (affects all suggestion previews)
  const [suggestionLevel, setSuggestionLevel] = useState(0);
  // Temporary slider value during drag (for smooth UI)
  const [tempSliderValue, setTempSliderValue] = useState(0);
  // Maximum level available for current dataset
  const [maxLevel, setMaxLevel] = useState(100);
  
  // Suggestions preview data (all algorithms at current slider level)
  const [suggestionsData, setSuggestionsData] = useState({});
  
  // Persist injected points to apply after loading suggestions
  const [injectedPoints, setInjectedPoints] = useState([]);
  
  // Tutorial Joyride state
  const [runTutorial, setRunTutorial] = useState(false);
  const [tutorialSteps, setTutorialSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [tutorialActionCompleted, setTutorialActionCompleted] = useState(false);
  const [tutorialReminderTimeout, setTutorialReminderTimeout] = useState(null);
  
  // Track synthetic (injected) point x-coordinates to enable selective erasing
  const [syntheticPointsX, setSyntheticPointsX] = useState([]);
  
  // Per-device configuration with selection history
  const [deviceConfigs, setDeviceConfigs] = useState({
    tablet: { 
      history: [], // Array of {algorithm, level, data, result}
      currentIndex: -1, // -1 means showing original data
      preview: null // Preview before finalization
    },
    mobile: { 
      history: [], 
      currentIndex: -1,
      preview: null
    },
    smartwatch: { 
      history: [], 
      currentIndex: -1,
      preview: null
    }
  });
  
  // Priority points (user-selected points on chart)
  const [priorityPoints, setPriorityPoints] = useState([]);
  
  // Selection mode for interactive tools
  const [selectionMode, setSelectionMode] = useState('point');
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  
  // === EFFECTS ===
  
  // Tutorial reminder effect - reminds user to perform action if they don't within 5 seconds
  useEffect(() => {
    if (runTutorial && tutorialSteps[stepIndex]?.requireAction) {
      const actionType = tutorialSteps[stepIndex]?.actionType;
      
      // Only set reminder for point selection actions
      if (actionType === 'clickPoint' || actionType === 'brushPeakArea' || 
          actionType === 'brushValleyArea' || actionType === 'erasePoint') {
        
        // Clear any existing timeout
        if (tutorialReminderTimeout) {
          clearTimeout(tutorialReminderTimeout);
        }
        
        // Set new 15-second reminder
        const timeout = setTimeout(() => {
          alert('👆 Don\'t forget to perform the action on the chart! ' + 
                tutorialSteps[stepIndex]?.content);
        }, 15000);
        
        setTutorialReminderTimeout(timeout);
        
        return () => {
          if (timeout) clearTimeout(timeout);
        };
      }
    }
  }, [runTutorial, stepIndex, tutorialSteps]);
  
  // Initialize logger and load initial data
  useEffect(() => {
    const scenario = SCENARIOS[currentScenario];
    // interactionLogger.startSession(scenario.dataset, currentScenario);
    loadDataForScenario();
  }, []);
  
  // Load data when scenario changes
  useEffect(() => {
    const scenario = SCENARIOS[currentScenario];
    setCurrentDataset(scenario.dataset);
    setTargetDisplay('tablet'); // Reset to default display
    setPriorityPoints([]); // Clear priority points
    setInjectedPoints([]); // Clear injected points
    setSyntheticPointsX([]); // Clear synthetic point tracking
    setSuggestionLevel(0); // Reset to level 0 (will be updated to middle after data loads)
    setTempSliderValue(0); // Reset temp value too
    
    // Reset point selection mode for all devices
    setPointSelectionMode({
      tablet: false,
      mobile: false,
      smartwatch: false
    });
    setSelectedPointsByDevice({
      tablet: [],
      mobile: [],
      smartwatch: []
    });
    
    // Reset device configs
    setDeviceConfigs({
      tablet: { history: [], currentIndex: -1, preview: null },
      mobile: { history: [], currentIndex: -1, preview: null },
      smartwatch: { history: [], currentIndex: -1, preview: null }
    });
    loadDataForScenario();
    // interactionLogger.logScenarioChange(currentScenario, currentScenario - 1);
  }, [currentScenario]);
  
  // Start tutorial after data is loaded for tutorial scenarios
  useEffect(() => {
    const scenario = SCENARIOS[currentScenario];
    if (scenario?.isTutorial && originalData && !loading) {
      // Collapse accordion for tutorial scenarios so users can expand it
      setExpandedDevice(null);
      
      const steps = getTutorialSteps(currentScenario);
      setTutorialSteps(steps);
      setStepIndex(0);
      // Delay tutorial start to allow UI to render
      setTimeout(() => setRunTutorial(true), 1000);
    } else if (!scenario?.isTutorial) {
      setRunTutorial(false);
    }
  }, [currentScenario, originalData, loading]);

  
  // === DATA LOADING ===
  
  const loadDataForScenario = async () => {
    setLoading(true);
    setError(null);
    setProgress(10);
    
    try {
      const scenario = SCENARIOS[currentScenario];
      const data = await loadOriginalData(scenario.dataset);
      
      setOriginalData(data);
      setProgress(50);
      
      // Get max level for this dataset (synchronous now)
      const max = getMaxLevelForDataset(scenario.dataset);
      setMaxLevel(max);
      
      // Set slider to middle by default
      const middleLevel = Math.floor(max / 2);
      setSuggestionLevel(middleLevel);
      setTempSliderValue(middleLevel);
      
      setProgress(100);
    } catch (err) {
      console.error('Error loading scenario data:', err);
      setError(`Failed to load data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };
  
  const loadAllSuggestions = useCallback(async () => {
    const scenario = SCENARIOS[currentScenario];
    
    // Determine which algorithms to load
    const algorithmsToLoad = scenario?.singleAlgorithm 
      ? [scenario.algorithmKey] // Load only the specified algorithm for single algorithm scenarios
      : STUDY_ALGORITHMS; // Load all algorithms for normal scenarios
    
    const suggestions = {};
    for (const algoKey of algorithmsToLoad) {
      try {
        const result = await loadPreComputedResult(currentDataset, algoKey, suggestionLevel);
        
        if (result && result.output) {
          suggestions[algoKey] = {
            data: formatOutputForChart(result.output),
            pae: result.pae,
            result: result
          };
        }
      } catch (err) {
        console.error(`Failed to load ${algoKey}:`, err);
      }
    }
    
    // Inject persisted points into all suggestions
    if (injectedPoints.length > 0) {
      console.log('Injecting points:', injectedPoints);
      Object.keys(suggestions).forEach(algoKey => {
        if (suggestions[algoKey]?.data) {
          const mergedData = [...suggestions[algoKey].data];
          const beforeCount = mergedData.length;
          
          injectedPoints.forEach(point => {
            // Check for exact x-coordinate match
            const existingIndex = mergedData.findIndex(p => p.x === point[0]);
            if (existingIndex >= 0) {
              // Replace existing point's y-value with the selected point's y-value
              mergedData[existingIndex].y = point[1];
            } else {
              // Add new point if x-coordinate doesn't exist
              mergedData.push({ x: point[0], y: point[1] });
            }
          });
          
          mergedData.sort((a, b) => a.x - b.x);
          suggestions[algoKey].data = mergedData;
          
          const afterCount = mergedData.length;
          console.log(`${algoKey}: ${beforeCount} -> ${afterCount} points (${afterCount - beforeCount} new, ${injectedPoints.length - (afterCount - beforeCount)} replaced)`);
        }
      });
    }
    
    setSuggestionsData(suggestions);
  }, [currentDataset, suggestionLevel, currentScenario, injectedPoints]);
  
  // Load suggestions when slider level changes, scenario changes, or injected points change
  // Note: When injectedPoints is cleared, this reloads fresh data from JSON files,
  // effectively restoring original algorithm outputs at previously-injected x-coordinates
  useEffect(() => {
    if (originalData) {
      loadAllSuggestions();
    }
  }, [originalData, loadAllSuggestions, currentScenario, currentDataset]);
  
  // === POINT SELECTION HANDLERS ===
  
  const togglePointSelectionMode = (deviceKey) => {
    const isClosing = pointSelectionMode[deviceKey]; // Check if we're closing the mode
    
    setPointSelectionMode(prev => ({
      ...prev,
      [deviceKey]: !prev[deviceKey]
    }));
    
    // Scroll to the chart area after a brief delay to let the tools render
    setTimeout(() => {
      const chartElement = document.querySelector(`.device-chart-${deviceKey}`);
      if (chartElement) {
        chartElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
    
    // Auto-advance tutorial when selecting points button is clicked (step 3 -> step 4)
    if (runTutorial && currentScenario === 'T3' && stepIndex === 3) {
      setTimeout(() => {
        setStepIndex(stepIndex + 1);
        setTutorialActionCompleted(false);
      }, 500);
    }
    
    // Auto-advance tutorial when submitting selection (closing point selection mode)
    if (runTutorial && isClosing && tutorialSteps[stepIndex]?.actionType === 'submitSelection') {
      setTimeout(() => {
        setStepIndex(stepIndex + 1);
        setTutorialActionCompleted(false);
      }, 300);
    }
  };
  
  const handleToolModeChange = (deviceKey, mode) => {
    console.log('handleToolModeChange called:', { deviceKey, mode, currentAction: tutorialSteps[stepIndex]?.actionType, stepIndex });
    setSelectionToolMode(prev => ({ ...prev, [deviceKey]: mode }));
    
    // Auto-advance tutorial based on tool selected
    if (runTutorial) {
      const currentAction = tutorialSteps[stepIndex]?.actionType;
      if (
        (currentAction === 'selectPointTool' && mode === 'point') ||
        (currentAction === 'selectPeakTool' && mode === 'brush_peak') ||
        (currentAction === 'selectValleyTool' && mode === 'brush_valley') ||
        (currentAction === 'selectEraseTool' && mode === 'erase')
      ) {
        console.log('Tutorial action matched, advancing step');
        setTimeout(() => {
          setStepIndex(stepIndex + 1);
          setTutorialActionCompleted(false);
        }, 300);
      }
    }
  };
  
  const handlePointSelect = (deviceKey, point) => {
    setSelectedPointsByDevice(prev => {
      const currentPoints = prev[deviceKey] || [];
      const pointExists = currentPoints.some(p => p[0] === point[0]);
      
      if (pointExists) {
        // Remove point if it exists
        return {
          ...prev,
          [deviceKey]: currentPoints.filter(p => p[0] !== point[0])
        };
      } else {
        // Add point
        return {
          ...prev,
          [deviceKey]: [...currentPoints, point]
        };
      }
    });
  };
  
  const submitPointSelection = async (deviceKey) => {
    const config = deviceConfigs[deviceKey];
    const selectedPoints = selectedPointsByDevice[deviceKey];
    
    // Get the current algorithm and level from preview or history
    const currentAlgorithm = config.preview?.algorithm || 
                             (config.currentIndex >= 0 ? config.history[config.currentIndex]?.algorithm : null);
    const currentLevel = config.preview?.level !== undefined ? config.preview.level :
                        (config.currentIndex >= 0 ? config.history[config.currentIndex]?.level : suggestionLevel);
    
    // Load fresh algorithm output for current level
    let baseData;
    if (currentAlgorithm && currentAlgorithm !== 'manual' && currentLevel !== undefined) {
      try {
        const result = await loadPreComputedResult(currentDataset, currentAlgorithm, currentLevel);
        baseData = result?.output ? formatOutputForChart(result.output) : formatOutputForChart(originalData?.output || []);
      } catch (err) {
        console.error('Failed to reload algorithm data:', err);
        baseData = formatOutputForChart(originalData?.output || []);
      }
    } else {
      baseData = formatOutputForChart(originalData?.output || []);
    }
    
    // Track synthetic point x-coordinates (all remaining selected points)
    const newSyntheticX = selectedPoints.map(p => p[0]);
    setSyntheticPointsX(newSyntheticX);
    
    // Inject selected points into fresh data (force update y-values)
    const injectPoints = (data, points) => {
      const mergedData = [...data];
      let injectedCount = 0;
      let replacedCount = 0;
      
      points.forEach(point => {
        const existingIndex = mergedData.findIndex(p => p.x === point[0]);
        if (existingIndex >= 0) {
          // Force update y-value
          mergedData[existingIndex].y = point[1];
          replacedCount++;
        } else {
          // Add new point
          mergedData.push({ x: point[0], y: point[1] });
          injectedCount++;
        }
      });
      
      mergedData.sort((a, b) => a.x - b.x);
      return { data: mergedData, injectedCount, replacedCount };
    };
    
    const { data: mergedData, injectedCount, replacedCount } = injectPoints(baseData, selectedPoints);
    
    // Update config with manual selection
    setDeviceConfigs(prev => ({
      ...prev,
      [deviceKey]: {
        ...prev[deviceKey],
        preview: {
          algorithm: 'manual',
          level: -1,
          data: mergedData,
          result: null
        }
      }
    }));
    
    // Persist injected points so they're applied after loading suggestions
    // Replace entire list with current selected points (handles erase properly)
    setInjectedPoints(selectedPoints);
    
    // interactionLogger.log({
    //   eventType: 'points_selected',
    //   display: deviceKey,
    //   pointCount: selectedPoints.length,
    //   injectedCount: injectedCount,
    //   replacedCount: replacedCount
    // });
    
    // Auto-advance tutorial when submitting selection
    if (runTutorial && tutorialSteps[stepIndex]?.actionType === 'submitSelection') {
      setTimeout(() => {
        setStepIndex(stepIndex + 1);
        setTutorialActionCompleted(false);
      }, 300);
    }
  };

  
  // === EVENT HANDLERS ===
  
  const handleDisplaySelect = (display) => {
    setTargetDisplay(display);
    // interactionLogger.logDisplaySelection(display);
    
    // Auto-advance tutorial if device is selected
    if (runTutorial && tutorialSteps[stepIndex]?.actionType === 'selectDevice') {
      setTimeout(() => {
        setStepIndex(stepIndex + 1);
        setTutorialActionCompleted(false);
      }, 300);
    }
  };
  
  const handleAlgorithmSelect = (algoKey) => {
    const suggestionData = suggestionsData[algoKey];
    if (!suggestionData) return;
    
    // interactionLogger.logAlgorithmChange(algoKey, deviceConfigs[targetDisplay].preview?.algorithm);
    
    // Auto-advance tutorial if algorithm is selected
    if (runTutorial && tutorialSteps[stepIndex]?.actionType === 'selectAlgorithm') {
      setTimeout(() => {
        setStepIndex(stepIndex + 1);
        setTutorialActionCompleted(false);
      }, 300);
    }
    
    // Set preview for the target device
    setDeviceConfigs(prev => ({
      ...prev,
      [targetDisplay]: {
        ...prev[targetDisplay],
        preview: {
          algorithm: algoKey,
          level: suggestionLevel,
          data: suggestionData.data,
          result: suggestionData.result
        }
      }
    }));
    
    // Scroll to the preview chart after a brief delay
    setTimeout(() => {
      const previewElement = document.querySelector(`.device-chart-${targetDisplay}`);
      if (previewElement) {
        previewElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 200);
  };
  
  const handleFinalize = () => {
    const config = deviceConfigs[targetDisplay];
    if (!config.preview) return;
    
    // Auto-advance tutorial if finalize button is clicked
    if (runTutorial && tutorialSteps[stepIndex]?.actionType === 'finalizeSelection') {
      setTimeout(() => {
        setStepIndex(stepIndex + 1);
        setTutorialActionCompleted(false);
      }, 300);
    }
    
    // Add preview to history
    const newHistory = [...config.history.slice(0, config.currentIndex + 1), config.preview];
    
    setDeviceConfigs(prev => ({
      ...prev,
      [targetDisplay]: {
        ...prev[targetDisplay],
        history: newHistory,
        currentIndex: newHistory.length - 1,
        preview: null
      }
    }));
    
    // interactionLogger.log({ 
    //   eventType: 'algorithm_finalized',
    //   display: targetDisplay,
    //   algorithm: config.preview.algorithm,
    //   level: config.preview.level
    // });
  };
  
  const handleUndo = (display) => {
    const config = deviceConfigs[display];
    if (config.currentIndex > -1) {
      setDeviceConfigs(prev => ({
        ...prev,
        [display]: {
          ...prev[display],
          currentIndex: config.currentIndex - 1,
          preview: null
        }
      }));
      
      // Auto-advance tutorial if back button is clicked
      if (runTutorial && tutorialSteps[stepIndex]?.actionType === 'clickBackButton') {
        setTimeout(() => {
          setStepIndex(stepIndex + 1);
          setTutorialActionCompleted(false);
        }, 300);
      }
    }
  };
  
  const handleRedo = (display) => {
    const config = deviceConfigs[display];
    if (config.currentIndex < config.history.length - 1) {
      setDeviceConfigs(prev => ({
        ...prev,
        [display]: {
          ...prev[display],
          currentIndex: config.currentIndex + 1,
          preview: null
        }
      }));
      
      // Auto-advance tutorial if forward button is clicked
      if (runTutorial && tutorialSteps[stepIndex]?.actionType === 'clickForwardButton') {
        setTimeout(() => {
          setStepIndex(stepIndex + 1);
          setTutorialActionCompleted(false);
        }, 300);
      }
    }
  };
  
  const handleCancelPreview = () => {
    setDeviceConfigs(prev => ({
      ...prev,
      [targetDisplay]: {
        ...prev[targetDisplay],
        preview: null
      }
    }));
  };
  
  // Handle slider drag (visual update only)
  const handleLevelChange = (event, newValue) => {
    setTempSliderValue(newValue);
    
    // Auto-advance tutorial if slider is moved
    if (runTutorial && tutorialSteps[stepIndex]?.actionType === 'moveSlider') {
      setTimeout(() => {
        setStepIndex(stepIndex + 1);
        setTutorialActionCompleted(false);
      }, 300);
    }
  };
  
  // Handle slider release (commit and load data)
  const handleLevelChangeCommitted = (event, newValue) => {
    // interactionLogger.logLevelAdjustment(newValue, null, suggestionLevel);
    setSuggestionLevel(newValue);
    
    // Auto-advance tutorial when slider is adjusted
    if (runTutorial && tutorialSteps[stepIndex]?.actionType === 'adjustSlider') {
      setTimeout(() => {
        setStepIndex(stepIndex + 1);
        setTutorialActionCompleted(false);
      }, 300);
    }
  };
  
  const handlePointsSelected = (points) => {
    // Log each new point
    // if (points.length > priorityPoints.length) {
    //   interactionLogger.logPointSelect(points[points.length - 1], points.length);
    // } else if (points.length < priorityPoints.length) {
    //   interactionLogger.logPointDeselect(null, points.length);
    // }
    setPriorityPoints(points);
  };
  
  const handleClearPoints = () => {
    setPriorityPoints([]);
    // interactionLogger.log({ eventType: 'points_cleared' });
  };
  
  const handleNextScenario = () => {
    // Check if any device has an unfinalized preview
    const devicesWithPreview = Object.entries(deviceConfigs)
      .filter(([_, config]) => config.preview !== null);
    
    if (devicesWithPreview.length > 0) {
      // Get the first device with unfinalized preview
      const [firstDevice, _] = devicesWithPreview[0];
      const deviceLabel = DISPLAY_SIZES[firstDevice].label;
      
      // Scroll to the first device that needs finalization
      setTimeout(() => {
        const deviceElement = document.querySelector(`.device-chart-${firstDevice}`);
        if (deviceElement) {
          deviceElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        
        // Show alert after scrolling
        setTimeout(() => {
          const deviceLabels = devicesWithPreview.map(([display, _]) => DISPLAY_SIZES[display].label);
          alert(`Please finalize your selection for ${deviceLabels.join(', ')} before moving to the next scenario. Click the "Finalize" button to save your current preview.`);
        }, 500);
      }, 100);
      
      return;
    }
    
    // Log completion of current scenario
    const config = deviceConfigs[targetDisplay];
    const currentData = config.currentIndex >= 0 ? config.history[config.currentIndex] : null;
    // interactionLogger.logScenarioComplete({
    //   algorithm: currentData?.algorithm,
    //   level: currentData?.level,
    //   targetDisplay,
    //   priorityPoints: priorityPoints.length,
    //   pae: currentData?.result?.pae
    // });
    
    // Collapse any open accordion
    setExpandedDevice(null);
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Move to next scenario using explicit order
    const currentIndex = SCENARIO_ORDER.indexOf(String(currentScenario));
    
    if (currentIndex < SCENARIO_ORDER.length - 1) {
      const nextScenario = SCENARIO_ORDER[currentIndex + 1];
      setCurrentScenario(nextScenario);
    } else {
      // Study complete - show survey
      setShowSurvey(true);
    }
  };
  
  const handleSurveySubmit = (responses) => {
    // Log survey responses
    // interactionLogger.log({
    //   eventType: 'survey_completed',
    //   prolificId: prolificId,
    //   demographics: demographicsData,
    //   responses: responses,
    //   timestamp: new Date().toISOString()
    // });
    
    console.log('[Study] Survey completed for Prolific ID:', prolificId);
    console.log('[Study] Demographics:', demographicsData);
    console.log('[Study] Survey responses:', responses);
    
    setSurveyResponses(responses);
    setShowSurvey(false);
    setShowFinished(true);
  };
  
  // Navigation handlers for introduction and consent
  const handleIntroductionNext = (id) => {
    setProlificId(id);
    setStudyPhase('consent');
    console.log('[Study] Prolific ID recorded:', id);
  };
  
  const handleConsentBack = () => {
    setStudyPhase('introduction');
  };
  
  const handleConsentNext = () => {
    setStudyPhase('demographics');
  };
  
  const handleDemographicsBack = () => {
    setStudyPhase('consent');
  };
  
  const handleDemographicsNext = (demographics) => {
    setDemographicsData(demographics);
    setStudyPhase('study');
    console.log('[Study] Demographics recorded:', demographics);
  };
  
  const handlePreviousScenario = () => {
    const currentIndex = SCENARIO_ORDER.indexOf(String(currentScenario));
    
    if (currentIndex > 0) {
      const prevScenario = SCENARIO_ORDER[currentIndex - 1];
      setCurrentScenario(prevScenario);
    }
  };
  
  const handleExportLogs = () => {
    // interactionLogger.downloadLogs();
  };
  
  const handleCopyCode = () => {
    navigator.clipboard.writeText('CUXSTBK6');
    setShowCopySnackbar(true);
  };
  
  // === UTILITY FUNCTIONS ===
  
  const getInteractiveChartData = () => {
    const config = deviceConfigs[targetDisplay];
    const displayData = config.preview || (config.currentIndex >= 0 ? config.history[config.currentIndex] : null);
    
    if (displayData && displayData.data.length > 0) {
      return ensurePriorityPointsInOutput(displayData.data, priorityPoints);
    }
    return formatOutputForChart(originalData?.output || []);
  };
  
  // Get data for a specific device (for InteractiveResizeChart)
  const getDeviceData = (deviceKey) => {
    const config = deviceConfigs[deviceKey];
    const displayData = config.preview || (config.currentIndex >= 0 ? config.history[config.currentIndex] : null);
    
    if (displayData && displayData.data.length > 0) {
      return displayData.data;
    }
    return formatOutputForChart(originalData?.output || []);
  };
  
  const ensurePriorityPointsInOutput = (outputData, priorityPoints) => {
    // Check if each priority point exists in output, if not add it
    const outputIndices = new Set(outputData.map(d => d.index));
    const missingPoints = priorityPoints.filter(point => !outputIndices.has(point.index));
    
    if (missingPoints.length > 0) {
      // Add missing points and sort by index
      const combined = [...outputData, ...missingPoints];
      return combined.sort((a, b) => a.index - b.index);
    }
    return outputData;
  };
  
  const getDisplayDimensions = (displayKey) => {
    const config = getDisplayConfig(displayKey);
    return { width: config.width, height: config.height };
  };
  
  const getScaledChartDimensions = (deviceWidth) => {
    // Base chart size: 1000 x 375
    const baseWidth = 1000;
    const baseHeight = 375;
    
    // Scale to device width, but cap at max container width (e.g., 1200px for readability)
    const maxContainerWidth = 1200;
    const scaledWidth = Math.min(deviceWidth, maxContainerWidth);
    const scale = scaledWidth / baseWidth;
    
    return {
      width: Math.round(baseWidth * scale),
      height: Math.round(baseHeight * scale)
    };
  };
  
  // === TUTORIAL JOYRIDE HANDLERS ===
  
  const handleJoyrideCallback = (data) => {
    const { status, type, index, action, lifecycle } = data;
    
    // Handle errors (like target not found) by moving to next step
    if (status === 'error' || (lifecycle === 'error' && type === 'error:target_not_found')) {
      console.warn('Joyride target not found, moving to next step');
      setStepIndex(index + 1);
      setTutorialActionCompleted(false);
      return;
    }
    
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      // Tutorial finished or skipped
      setRunTutorial(false);
      setStepIndex(0);
      setTutorialActionCompleted(false);
    } else if (type === EVENTS.STEP_AFTER && action === 'next') {
      // Only allow next if action is completed (or step doesn't require action)
      const currentStep = tutorialSteps[index];
      if (!currentStep?.requireAction || tutorialActionCompleted) {
        setStepIndex(index + 1);
        setTutorialActionCompleted(false); // Reset for next step
        
        // Auto-select tool when advancing to brush instruction steps
        const nextStep = tutorialSteps[index + 1];
        if (nextStep?.actionType === 'brushPeakArea') {
          setSelectionToolMode(prev => ({ ...prev, tablet: 'brush_peak' }));
        } else if (nextStep?.actionType === 'brushValleyArea') {
          setSelectionToolMode(prev => ({ ...prev, tablet: 'brush_valley' }));
        } else if (nextStep?.actionType === 'erasePoint') {
          setSelectionToolMode(prev => ({ ...prev, tablet: 'erase' }));
        }
      }
    } else if (type === EVENTS.STEP_AFTER && action === 'prev') {
      // Always allow going back
      setStepIndex(index - 1);
      setTutorialActionCompleted(false);
    }
  };
  
  // Mark tutorial action as completed
  const markTutorialActionComplete = () => {
    setTutorialActionCompleted(true);
  };
  
  // === RENDER ===
  
  const scenario = SCENARIOS[currentScenario];
  const datasetInfo = DATASETS[currentDataset];
  
  // Calculate if we're ready to show configuration controls
  const canConfigure = originalData && targetDisplay;
  
  // Show introduction page
  if (studyPhase === 'introduction') {
    return <IntroductionPage onNext={handleIntroductionNext} />;
  }
  
  // Show consent form
  if (studyPhase === 'consent') {
    return <ConsentForm onNext={handleConsentNext} onBack={handleConsentBack} />;
  }
  
  // Show demographics page
  if (studyPhase === 'demographics') {
    return <DemographicsPage onNext={handleDemographicsNext} onBack={handleDemographicsBack} />;
  }
  
  // Show survey page if study is complete
  if (showSurvey) {
    return (
      <Box sx={{ p: 3, maxWidth: 1600, margin: '0 auto' }}>
        <PostStudySurvey onSubmit={handleSurveySubmit} />
      </Box>
    );
  }
  
  // Show finished page after survey submission
  if (showFinished) {
    const completionCode = 'CUXSTBK6';
    
    return (
      <Box sx={{ p: 3, maxWidth: 1600, margin: '0 auto' }}>
        <Paper elevation={2} sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="h3" sx={{ mb: 3, fontWeight: 'bold', color: 'success.main' }}>
            🎉 Study Complete!
          </Typography>
          <Typography variant="h5" sx={{ mb: 4, color: 'text.secondary' }}>
            Thank you for participating in our study.
          </Typography>
          {prolificId && (
            <Typography variant="body1" sx={{ mb: 4, fontWeight: 'bold' }}>
              Prolific ID: {prolificId}
            </Typography>
          )}
          
          <Box sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
            <Typography variant="body1" sx={{ mb: 3 }}>
              Please complete the following steps to receive your payment:
            </Typography>
            
            <Box sx={{ textAlign: 'left', mb: 3 }}>
              <Typography variant="body1" sx={{ mb: 2, fontWeight: 'bold' }}>
                Step 1: Copy your completion code
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <TextField
                  value={completionCode}
                  InputProps={{
                    readOnly: true,
                    sx: { fontFamily: 'monospace', fontSize: '1.2rem', fontWeight: 'bold' }
                  }}
                  fullWidth
                  sx={{ maxWidth: 250 }}
                />
                <IconButton 
                  onClick={handleCopyCode}
                  color="primary"
                  size="large"
                  sx={{ 
                    border: '2px solid',
                    borderColor: 'primary.main',
                    '&:hover': { bgcolor: 'primary.light' }
                  }}
                >
                  <ContentCopyIcon />
                </IconButton>
              </Box>
              
              <Typography variant="body1" sx={{ mb: 2, fontWeight: 'bold' }}>
                Step 2: Return to Prolific
              </Typography>
              <Button
                variant="contained"
                size="large"
                href="https://app.prolific.com/submissions/complete?cc=CUXSTBK6"
                target="_blank"
                rel="noopener noreferrer"
                sx={{ px: 4, py: 1.5, fontSize: '1.1rem', mb: 3 }}
              >
                Return to Prolific
              </Button>
              
              <Typography variant="body1" sx={{ mb: 1, fontWeight: 'bold' }}>
                Step 3: Paste the completion code
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                If prompted, paste the completion code (CUXSTBK6) in Prolific to confirm your participation.
              </Typography>
            </Box>
          </Box>
          
          <Typography variant="body2" sx={{ mt: 4, color: 'text.secondary' }}>
            Your responses have been automatically recorded. Thank you for your contribution to our research!
          </Typography>
        </Paper>
        
        <Snackbar
          open={showCopySnackbar}
          autoHideDuration={2000}
          onClose={() => setShowCopySnackbar(false)}
          message="Completion code copied to clipboard!"
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        />
      </Box>
    );
  }
  
  return (
    <Box sx={{ p: 3, maxWidth: 1600, margin: '0 auto' }}>
      {/* Joyride Tutorial Component */}
      <Joyride
        steps={tutorialSteps.map((step, idx) => ({
          ...step,
          content: (
            <Box>
              <Typography variant="body1" sx={{ mb: 2 }}>
                {step.content}
              </Typography>
              {step.requireAction && idx === stepIndex && !tutorialActionCompleted && (
                <Typography variant="body2" sx={{ color: '#ff9800', fontWeight: 'bold', fontStyle: 'italic' }}>
                  ⚠️ Complete the action above to continue
                </Typography>
              )}
              {step.requireAction && idx === stepIndex && tutorialActionCompleted && (
                <Typography variant="body2" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                  ✅ Action completed! Click Next to continue
                </Typography>
              )}
            </Box>
          )
        }))}
        run={runTutorial}
        stepIndex={stepIndex}
        continuous
        showProgress={false}
        disableScrolling={false}
        spotlightPadding={10}
        disableCloseOnEsc={true}
        disableOverlayClose={true}
        showSkipButton={false}
        hideBackButton={true}
        hideCloseButton={true}
        callback={handleJoyrideCallback}
        styles={joyrideStyles}
        locale={{
          close: 'Close',
          last: 'Finish',
          next: tutorialSteps[stepIndex]?.requireAction && !tutorialActionCompleted ? 'Complete Action First' : 'Next'
        }}
      />
      
      {/* Header with progress */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            Adaptive Line Chart Study
          </Typography>
          {scenario.isTutorial && (
            <Box sx={{ 
              backgroundColor: '#FFA726', 
              color: 'white', 
              px: 2, 
              py: 0.5, 
              borderRadius: 2,
              fontWeight: 'bold',
              fontSize: '1.1rem'
            }}>
              📚 TUTORIAL
            </Box>
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {scenario.isTutorial 
              ? `Tutorial Progress: ${currentScenario} of 4` 
              : `Main Study - Scenario ${currentScenario} of ${Object.keys(SCENARIOS).length - 4}`}
          </Typography>
          <LinearProgress 
            variant="determinate" 
            value={scenario.isTutorial 
              ? ((currentScenario.replace('T', '') / 4) * 100)
              : (((parseInt(currentScenario) - 1) / (Object.keys(SCENARIOS).length - 4)) * 100)}
            sx={{ flex: 1, height: 8, borderRadius: 4 }}
          />
        </Box>
        
        {/* Tutorial completion message
        {currentScenario === 'T3' && (
          <Alert severity="success" sx={{ mb: 2, fontSize: '1.1rem' }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
              🎉 Tutorial Complete!
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              You've learned all the features! Click the button below to begin the main study.
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Button
                className="begin-main-study-button"
                variant="contained"
                size="large"
                onClick={() => setCurrentScenario(1)}
                sx={{ 
                  backgroundColor: '#2E7D32',
                  fontSize: '1.2rem',
                  fontWeight: 'bold',
                  py: 1.5,
                  px: 4,
                  '&:hover': { backgroundColor: '#1B5E20' }
                }}
              >
                ▶️ BEGIN MAIN STUDY
              </Button>
            </Box>
          </Alert>
        )} */}
      </Box>
      
      {/* Loading indicator */}
      {loading && progress < 100 && (
        <LinearProgress variant="determinate" value={progress} sx={{ mb: 2 }} />
      )}
      
      {/* Error display */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      {/* Scenario Description */}
      <ScenarioDisplay
        className="scenario-description"
        scenarioNumber={scenario.number}
        scenarioText={scenario.text}
        dataset={datasetInfo?.label || currentDataset}
        isCollapsible={true}
      />
      
      {/* Main Content - Always visible */}
      {originalData && (
        <>
          {/* Multi-Device Display - All Three Displays */}
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Grid container spacing={3} direction="column">
              {Object.keys(DISPLAY_SIZES).map((displayKey) => {
                const isTarget = displayKey === targetDisplay;
                const dims = getDisplayDimensions(displayKey);
                
                // Scale chart to device width (base 1000x375)
                const chartDims = getScaledChartDimensions(dims.width);
                
                // Get data for this device: preview > finalized > original
                const config = deviceConfigs[displayKey];
                const previewData = config.preview;
                const finalizedData = config.currentIndex >= 0 ? config.history[config.currentIndex] : null;
                const displayData = previewData || finalizedData;
                
                const deviceChartData = displayData ? displayData.data : formatOutputForChart(originalData?.output || []);
                const hasSelection = finalizedData !== null;
                const hasPreview = previewData !== null;
                
                const iconMap = {
                  tablet: <TabletIcon sx={{ fontSize: 40 }} />,
                  mobile: <PhoneAndroidIcon sx={{ fontSize: 40 }} />,
                  smartwatch: <WatchIcon sx={{ fontSize: 40 }} />
                };
                
                return (
                  <React.Fragment key={displayKey}>
                    <Grid 
                      item 
                      xs={12}
                      className={displayKey === 'tablet' ? 'device-chart-tablet' : displayKey === 'mobile' ? 'device-chart-mobile' : 'device-chart-smartwatch'}
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                      }}
                    >
                      <Box
                        onClick={() => handleDisplaySelect(displayKey)}
                        sx={{
                          border: isTarget ? '4px solid' : '2px solid',
                          borderColor: isTarget ? 'primary.main' : 'grey.300',
                          borderRadius: 2,
                          p: 2,
                          backgroundColor: isTarget ? '#f0f7ff' : 'white',
                          boxShadow: isTarget ? 6 : 2,
                          transition: 'all 0.3s ease',
                          width: '100%',
                          cursor: 'pointer',
                          '&:hover': {
                            boxShadow: 6,
                            transform: 'translateY(-2px)',
                            borderColor: 'primary.main'
                          }
                        }}
                      >
<Box className="device-history-controls" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                        <Button
                          className="device-back-button" 
                          size="small" 
                          disabled={config.currentIndex <= -1}
                          onClick={(e) => { e.stopPropagation(); handleUndo(displayKey); }}
                        >
                          ← Back
                        </Button>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {iconMap[displayKey]}
                          <Typography 
                            variant="h6"
                            sx={{ 
                              fontWeight: isTarget ? 'bold' : 'normal',
                              color: isTarget ? 'primary.main' : 'text.primary'
                            }}
                          >
                            {DISPLAY_SIZES[displayKey].label}
                            {isTarget && <span style={{ marginLeft: 8 }}>✓</span>}
                          </Typography>
                        </Box>
                        <Button
                          className="device-forward-button" 
                          size="small" 
                          disabled={config.currentIndex >= config.history.length - 1}
                          onClick={(e) => { e.stopPropagation(); handleRedo(displayKey); }}
                        >
                          Forward →
                        </Button>
                        </Box>
                        
                        <Box className="device-preview-chart" sx={{ 
                          display: 'flex', 
                          justifyContent: 'center',
                          alignItems: 'center',
                          minHeight: 300,
                          gap: 2
                        }}>
                          {pointSelectionMode[displayKey] && (
                            <BrushSelectionTool
                              selectionMode={selectionToolMode[displayKey]}
                              setSelectionMode={(mode) => handleToolModeChange(displayKey, mode)}
                              chartHeight={chartDims.height}
                            />
                          )}
                          {pointSelectionMode[displayKey] ? (
                            <InteractiveBrushChart
                              dataset={deviceChartData}
                              width={chartDims.width}
                              height={chartDims.height}
                              selectionMode={selectionToolMode[displayKey]}
                              priorityPoints={selectedPointsByDevice[displayKey]?.map(p => ({ x: p[0], y: p[1] })) || []}
                              onSelectPoints={(points) => {
                                // Convert back to array format and update state
                                const pointsArray = points.map(p => [p.x, p.y]);
                                const prevPoints = selectedPointsByDevice[displayKey] || [];
                                
                                setSelectedPointsByDevice(prev => ({
                                  ...prev,
                                  [displayKey]: pointsArray
                                }));
                                
                                // Tutorial advancement logic
                                if (runTutorial && tutorialSteps[stepIndex]) {
                                  const currentAction = tutorialSteps[stepIndex]?.actionType;
                                  const pointAdded = pointsArray.length > prevPoints.length;
                                  const pointRemoved = pointsArray.length < prevPoints.length;
                                  
                                  console.log('Point selection changed:', { 
                                    currentAction, 
                                    pointAdded, 
                                    pointRemoved, 
                                    stepIndex,
                                    prevLength: prevPoints.length,
                                    newLength: pointsArray.length
                                  });
                                  
                                  // Clear reminder timeout when action is performed
                                  if (tutorialReminderTimeout) {
                                    clearTimeout(tutorialReminderTimeout);
                                    setTutorialReminderTimeout(null);
                                  }
                                  
                                  if (currentAction === 'clickPoint' && pointAdded) {
                                    console.log('Advancing from clickPoint');
                                    setTimeout(() => {
                                      setStepIndex(stepIndex + 1);
                                      setTutorialActionCompleted(false);
                                    }, 300);
                                  } else if (currentAction === 'brushPeakArea' && pointAdded) {
                                    console.log('Advancing from brushPeakArea');
                                    setTimeout(() => {
                                      setStepIndex(stepIndex + 1);
                                      setTutorialActionCompleted(false);
                                    }, 300);
                                  } else if (currentAction === 'brushValleyArea' && pointAdded) {
                                    console.log('Advancing from brushValleyArea');
                                    setTimeout(() => {
                                      setStepIndex(stepIndex + 1);
                                      setTutorialActionCompleted(false);
                                    }, 300);
                                  } else if (currentAction === 'erasePoint' && pointRemoved) {
                                    console.log('Advancing from erasePoint');
                                    setTimeout(() => {
                                      setStepIndex(stepIndex + 1);
                                      setTutorialActionCompleted(false);
                                    }, 300);
                                  }
                                }
                              }}
                            />
                          ) : (
                            <Chart
                              dataset={deviceChartData}
                              originalDataset={formatOutputForChart(originalData?.output || [])}
                              width={chartDims.width}
                              height={chartDims.height}
                            />
                          )}
                        </Box>
                        
                        {/* Point Selection Controls */}
                        {SCENARIOS[currentScenario].enablePointSelection && (
                          <Box className="point-selection-feature" sx={{ 
                            mt: 2, 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: 1, 
                            alignItems: 'center',
                            ...(SCENARIOS[currentScenario].isTutorial && currentScenario === 'T3' && {
                              backgroundColor: '#fff3e0',
                              border: '3px solid #ff9800',
                              borderRadius: 2,
                              p: 3,
                              boxShadow: '0 4px 20px rgba(255, 152, 0, 0.3)'
                            })
                          }}>
                            {SCENARIOS[currentScenario].isTutorial && currentScenario === 'T3' && (
                              <Typography variant="h6" sx={{ 
                                color: '#ff9800', 
                                fontWeight: 'bold', 
                                textAlign: 'center', 
                                mb: 1,
                                fontSize: '1.3rem'
                              }}>
                                ✨ NEW FEATURE: Manual Point Selection ✨
                              </Typography>
                            )}
                            <Typography variant="body1" sx={{ 
                              color: 'text.secondary', 
                              textAlign: 'center', 
                              mb: 1, 
                              fontWeight: 500,
                              ...(SCENARIOS[currentScenario].isTutorial && currentScenario === 'T3' && {
                                fontSize: '1.15rem',
                                fontWeight: 600,
                                color: '#e65100'
                              })
                            }}>
                              You can manually select important data points to ensure they are preserved in the output
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button
                                className="select-points-button"
                                size={SCENARIOS[currentScenario].isTutorial && currentScenario === 'T3' ? "large" : "medium"}
                                variant={pointSelectionMode[displayKey] ? "contained" : "contained"}
                                color={pointSelectionMode[displayKey] ? "error" : "primary"}
                                onClick={(e) => { e.stopPropagation(); togglePointSelectionMode(displayKey); }}
                                sx={{ 
                                  minWidth: 140,
                                  ...(SCENARIOS[currentScenario].isTutorial && currentScenario === 'T3' && {
                                    fontSize: '1.1rem',
                                    fontWeight: 'bold',
                                    py: 1.5,
                                    px: 3,
                                    boxShadow: 3
                                  })
                                }}
                              >
                                {pointSelectionMode[displayKey] ? 'Exit Selection' : 'Select Points'}
                              </Button>
                              {pointSelectionMode[displayKey] && selectedPointsByDevice[displayKey]?.length > 0 && (
                                <>
                                  <Button
                                    className="submit-selection-button"
                                    size="medium"
                                    variant="contained"
                                    color="success"
                                    onClick={(e) => { e.stopPropagation(); submitPointSelection(displayKey); }}
                                  >
                                    Submit Selection ({selectedPointsByDevice[displayKey].length} points)
                                  </Button>
                                  <Button
                                    size="medium"
                                    variant="outlined"
                                    color="error"
                                    onClick={(e) => { 
                                      e.stopPropagation();
                                      // Only clear synthetic (user-selected) points
                                      const currentPoints = selectedPointsByDevice[displayKey] || [];
                                      const syntheticOnly = currentPoints.filter(p => syntheticPointsX.includes(p[0]));
                                      setSelectedPointsByDevice(prev => ({ ...prev, [displayKey]: [] }));
                                      
                                      // Remove synthetic points from injected list
                                      // This triggers loadAllSuggestions() via useEffect, which reloads
                                      // fresh data from JSON files, restoring original algorithm outputs
                                      setInjectedPoints(prev => prev.filter(p => !syntheticOnly.some(sp => sp[0] === p[0])));
                                      setSyntheticPointsX(prev => prev.filter(x => !syntheticOnly.some(sp => sp[0] === x)));
                                    }}
                                  >
                                    Clear Selection
                                  </Button>
                                </>
                              )}
                            </Box>
                          </Box>
                        )}
                        
                        {displayData && (
                          <Box sx={{ mt: 2 }}>
                            <Typography variant="body2" sx={{ mb: 1, fontWeight: 'bold', textAlign: 'center' }}>
                              {displayData.level >= 0 ? `Simplification Level ${displayData.level}` : 'Custom Selection'}
                              {hasPreview && <span style={{ marginLeft: 8, color: '#ff9800' }}>Preview</span>}
                            </Typography>
                          </Box>
                        )}
                        
                        {/* Suggestions Accordion */}
                        <Accordion 
                          className={`suggestions-accordion suggestions-accordion-${displayKey}`}
                          expanded={expandedDevice === displayKey}
                          onChange={() => {
                            const newExpanded = expandedDevice === displayKey ? null : displayKey;
                            setExpandedDevice(newExpanded);
                            
                            // Scroll to keep the accordion in view when opening
                            if (newExpanded !== null) {
                              setTimeout(() => {
                                const accordionElement = document.querySelector(`.suggestions-accordion-${newExpanded}`);
                                if (accordionElement) {
                                  accordionElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                                }
                              }, 100);
                            }
                            
                            // Auto-advance tutorial if opening accordion in tutorial
                            if (runTutorial && newExpanded !== null && tutorialSteps[stepIndex]?.actionType === 'openAccordion') {
                              // Auto-advance to next step immediately - the tooltip will transition
                              setTimeout(() => {
                                setStepIndex(stepIndex + 1);
                                setTutorialActionCompleted(false);
                              }, 300);
                            }
                          }}
                          sx={{ mt: 2 }}
                        >
                          <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            sx={{
                              backgroundColor: '#e8f5e9',
                              '&:hover': { backgroundColor: '#c8e6c9' }
                            }}
                          >
                            <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#2e7d32' }}>
                              Show Simplified Suggestions
                            </Typography>
                          </AccordionSummary>
                          <AccordionDetails sx={{ p: 3, backgroundColor: '#f8f9fa' }}>
                            {expandedDevice === displayKey && (
                              <>
                                {hasPreview && (
                                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mb: 2 }}>
                                    <Button variant="outlined" size="small" onClick={(e) => { e.stopPropagation(); handleCancelPreview(); }}>
                                      Cancel
                                    </Button>
                                    <Button className="finalize-button" variant="contained" size="small" onClick={(e) => { e.stopPropagation(); handleFinalize(); }}>
                                      Finalize
                                    </Button>
                                  </Box>
                                )}
                                
                                <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
                                  Move the slider to change the simplification level for all suggestions
                                </Typography>
                                
                                <Box sx={{ mb: 3, px: 2 }} className="simplification-slider">
                                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 'bold' }}>
                                    Simplification Level: {tempSliderValue} / {maxLevel}
                                  </Typography>
                                  <Slider
                                    value={tempSliderValue}
                                    onChange={handleLevelChange}
                                    onChangeCommitted={handleLevelChangeCommitted}
                                    min={0}
                                    max={maxLevel}
                                    marks={[
                                      { value: 0, label: 'Min' },
                                      { value: maxLevel, label: 'Max' }
                                    ]}
                                    disabled={loading}
                                    valueLabelDisplay="auto"
                                  />
                                </Box>
                                
                                <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
                                  Click on an algorithm to preview it on this device
                                </Typography>
                                
                                <Grid container spacing={2} justifyContent={(() => {
                                  const scenario = SCENARIOS[currentScenario];
                                  return scenario?.singleAlgorithm ? 'center' : 'flex-start';
                                })()}>
                                  {(() => {
                                    const scenario = SCENARIOS[currentScenario];
                                    const algorithmsToShow = scenario?.singleAlgorithm 
                                      ? [scenario.algorithmKey]
                                      : STUDY_ALGORITHMS;
                                    return algorithmsToShow.map((algoKey, index) => {
                                    const config = ALGORITHM_CONFIG[algoKey];
                                    const suggestionData = suggestionsData[algoKey];
                                    
                                    return (
                                      <Grid item xs={12} sm={6} md={scenario?.singleAlgorithm ? 6 : 6} key={algoKey} sx={{ maxWidth: scenario?.singleAlgorithm ? undefined : '48%' }}>
                                        <Paper
                                          className={`algorithm-card algorithm-card-${index}`}
                                          elevation={suggestionData ? 3 : 1}
                                          sx={{
                                            p: 1.5,
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 1,
                                            cursor: suggestionData ? 'pointer' : 'default',
                                            opacity: suggestionData ? 1 : 0.5,
                                            transition: 'all 0.3s ease',
                                            border: suggestionData ? '2px solid transparent' : '2px dashed #ccc',
                                            position: 'relative',
                                            '&:hover': suggestionData ? {
                                              transform: 'translateY(-4px)',
                                              boxShadow: 6,
                                              borderColor: 'primary.main'
                                            } : {}
                                          }}
                                          onClick={() => suggestionData && handleAlgorithmSelect(algoKey)}
                                        >
                                          
                                          {suggestionData ? (
                                            <Box sx={{ 
                                              flex: 1, 
                                              display: 'flex', 
                                              alignItems: 'center', 
                                              justifyContent: 'center',
                                              overflow: 'hidden',
                                              maxWidth: '100%'
                                            }}>
                                              <Chart
                                                dataset={suggestionData.data}
                                                originalDataset={formatOutputForChart(originalData?.output || [])}
                                                width={400}
                                                height={150}
                                                priorityPoints={[]}
                                              />
                                            </Box>
                                          ) : (
                                            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
                                              <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                                                Loading...
                                              </Typography>
                                            </Box>
                                          )}
                                        </Paper>
                                      </Grid>
                                    );
                                    });
                                  })()}
                                </Grid>
                              </>
                            )}
                          </AccordionDetails>
                        </Accordion>
                      </Box>
                    </Grid>
                  </React.Fragment>
                );
              })}
            </Grid>
          </Paper>
          
          {/* Responsive Chart Preview */}
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
              Cross-Device Chart Preview
            </Typography>
            <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
              Drag the slider to see how your finalized charts look across different device sizes. 
              Each device shows its current selection (finalized algorithm output or original data).
            </Typography>
            
            {originalData ? (() => {
              
              // Get current data for each device (finalized, preview, or original)
              const tabletConfig = deviceConfigs.tablet;
              const mobileConfig = deviceConfigs.mobile;
              const smartwatchConfig = deviceConfigs.smartwatch;
              
              const tabletData = tabletConfig.preview?.data || 
                               (tabletConfig.currentIndex >= 0 ? tabletConfig.history[tabletConfig.currentIndex].data : null) ||
                               formatOutputForChart(originalData?.output || []);
              
              const mobileData = mobileConfig.preview?.data || 
                               (mobileConfig.currentIndex >= 0 ? mobileConfig.history[mobileConfig.currentIndex].data : null) ||
                               formatOutputForChart(originalData?.output || []);
              
              const smartwatchData = smartwatchConfig.preview?.data || 
                                   (smartwatchConfig.currentIndex >= 0 ? smartwatchConfig.history[smartwatchConfig.currentIndex].data : null) ||
                                   formatOutputForChart(originalData?.output || []);
              
              const interpolationData = [
                { 
                  label: DISPLAY_SIZES.tablet.label, 
                  width: DISPLAY_SIZES.tablet.width,
                  height: DISPLAY_SIZES.tablet.height, 
                  entropy: 0,
                  data: tabletData
                },
                { 
                  label: DISPLAY_SIZES.mobile.label, 
                  width: DISPLAY_SIZES.mobile.width,
                  height: DISPLAY_SIZES.mobile.height, 
                  entropy: 0,
                  data: mobileData
                },
                { 
                  label: DISPLAY_SIZES.smartwatch.label, 
                  width: DISPLAY_SIZES.smartwatch.width,
                  height: DISPLAY_SIZES.smartwatch.height,
                  entropy: 0,
                  data: smartwatchData
                }
              ];
              
              return (
                <InteractiveResizeChart
                  dataset={originalData}
                  initialWidth={DISPLAY_SIZES.tablet.width}
                  initialHeight={DISPLAY_SIZES.tablet.height}
                  optimalAspectRatio={DISPLAY_SIZES.tablet.height / DISPLAY_SIZES.tablet.width}
                  interpolationData={interpolationData}
                  onNormalize={async () => getInteractiveChartData()}
                  onSliderChange={() => {
                    // Auto-advance tutorial if cross-device slider is moved
                    if (runTutorial && tutorialSteps[stepIndex]?.actionType === 'moveSlider' && tutorialSteps[stepIndex]?.target === '.cross-device-slider') {
                      setTimeout(() => {
                        setStepIndex(stepIndex + 1);
                        setTutorialActionCompleted(false);
                      }, 300);
                    }
                  }}
                />
              );
            })() : (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                Loading original data...
              </Typography>
            )}
          </Paper>
          
          {/* Navigation */}
          <Box sx={{ display: 'center', justifyContent: 'flex-end', gap: 2 }}>            
            <Button
              className="next-scenario-button"
              variant="contained"
              onClick={handleNextScenario}
              // disabled={currentScenario === 'T3'}
              sx={currentScenario === 'T3' ? { 
                backgroundColor: 'success.main',
                '&:hover': { backgroundColor: 'success.dark' },
                fontSize: '1.1rem',
                fontWeight: 'bold'
              } : {}}
            >
              {currentScenario === 'T3'
                ? 'Begin Main Study 🚀'
                : (currentScenario === '11'   
                  ? 'Study Complete' 
                  : 'Save & Next Scenario →')}
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
};

export default App;
