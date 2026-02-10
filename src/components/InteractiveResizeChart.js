// src/components/InteractiveResizeChart.js
import React, { useEffect, useState, useMemo } from "react";
import { Box, Typography, Slider, CircularProgress } from "@mui/material";
import Chart from "./Chart";

// Helper: Linear interpolation between two points.
const linearInterpolate = (x, x1, y1, x2, y2) => {
  return y1 + ((x - x1) * (y2 - y1)) / (x2 - x1);
};

// Given a current width and an array of known points (sorted in descending order by width),
// this function returns an interpolated entropy.
const linearInterpolateEntropy = (currentWidth, knownPoints) => {
  if (!knownPoints || knownPoints.length === 0) return 0;
  if (currentWidth >= knownPoints[0].width) return knownPoints[0].entropy;
  if (currentWidth <= knownPoints[knownPoints.length - 1].width)
    return knownPoints[knownPoints.length - 1].entropy;
  for (let i = 0; i < knownPoints.length - 1; i++) {
    const p1 = knownPoints[i];
    const p2 = knownPoints[i + 1];
    if (currentWidth >= p2.width && currentWidth <= p1.width) {
      const ratio = (currentWidth - p2.width) / (p1.width - p2.width);
      return p2.entropy + ratio * (p1.entropy - p2.entropy);
    }
  }
  return 0;
};

const InteractiveResizeChart = ({
  dataset,
  initialWidth,
  initialHeight,
  optimalAspectRatio: aspectRatio,
  interpolationData = [], // Array of 4 objects: [{ label, width, entropy, data }, ...]
  onNormalize,       // Function: (targetEntropy, [ { width, height, label } ]) => Promise resolving to normalized chart data.
  onSliderChange,    // Optional callback when slider is moved
}) => {
  const [loading, setLoading] = useState(false);
  const [precomputedResults, setPrecomputedResults] = useState([]);
  const [selectedWidth, setSelectedWidth] = useState(initialWidth);
  const [chartData, setChartData] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);

  const marks = useMemo(() => {
    // Create marks for device sizes with their labels
    return interpolationData.map((device) => ({ 
      value: device.width, 
      label: device.label 
    })).sort((a, b) => a.value - b.value);
  }, [interpolationData]);

  // Calculate min and max for inversion
  const minWidth = marks.length > 0 ? marks[0].value : 324;
  const maxWidth = marks.length > 0 ? marks[marks.length - 1].value : 1536;


  // Pre-calculate chart data for device sizes and intermediate points
  useEffect(() => {
    if (interpolationData.length === 0) return;
    
    const maxW = initialWidth;
    const minW = Math.min(...interpolationData.map((pt) => pt.width));
    
    // Helper function to scale chart dimensions like in AppStudy
    const getScaledChartDimensions = (deviceWidth) => {
      const baseWidth = 1000;
      const baseHeight = 375;
      const maxContainerWidth = 1200;
      const scaledWidth = Math.min(deviceWidth, maxContainerWidth);
      const scale = scaledWidth / baseWidth;
      
      return {
        width: Math.round(baseWidth * scale),
        height: Math.round(baseHeight * scale)
      };
    };
    
    // Create widths: all device sizes plus increments
    const widthsSet = new Set();
    
    // Add device widths
    interpolationData.forEach(item => widthsSet.add(item.width));
    
    // Add intermediate widths (every 10px for smooth interpolation)
    for (let w = minW; w <= maxW; w += 10) {
      widthsSet.add(w);
    }
    
    const widths = Array.from(widthsSet).sort((a, b) => a - b);
    const sortedDevices = [...interpolationData].sort((a, b) => a.width - b.width);
    
    setLoading(true);
    const results = [];
    
    for (const w of widths) {
      // Find exact match or use same data (visual scaling only)
      const exactMatch = interpolationData.find(pt => pt.width === w);
      const chartDims = getScaledChartDimensions(w);
      
      if (exactMatch) {
        results.push({
          width: chartDims.width,
          height: chartDims.height,
          deviceWidth: w,
          label: exactMatch.label,
          chartData: exactMatch.data,
        });
      } else {
        // For intermediate sizes, use the data from the closest device
        const closest = sortedDevices.reduce((prev, curr) => 
          Math.abs(curr.width - w) < Math.abs(prev.width - w) ? curr : prev
        );
        
        results.push({
          width: chartDims.width,
          height: chartDims.height,
          deviceWidth: w,
          label: `${w}px`,
          chartData: closest.data,
        });
      }
    }
    
    setPrecomputedResults(results);
    setSelectedWidth(maxW);
    setLoading(false);
  }, [interpolationData, initialWidth, aspectRatio]);

  useEffect(() => {
    if (precomputedResults.length === 0) return;
    const findDataFromWidth =
      precomputedResults.length > 0
        ? precomputedResults.reduce(
          (prev, curr) =>
            Math.abs(curr.deviceWidth - selectedWidth) < Math.abs(prev.deviceWidth - selectedWidth)
              ? curr
              : prev,
          precomputedResults[0]
        )
        : null;

    setChartData(findDataFromWidth?.chartData);
    setSelectedResult(findDataFromWidth);
  }, [precomputedResults, selectedWidth]);

  const handleSliderChange = (e, newValue) => {
    // Invert the value so tablet (large) is on left, smartwatch (small) is on right
    const invertedValue = minWidth + maxWidth - newValue;
    setSelectedWidth(invertedValue);
    
    // Call callback if provided (for tutorial)
    if (onSliderChange) {
      onSliderChange(invertedValue);
    }
  };



  // useEffect(() => {
  //   const findDataFromWidth =
  //     precomputedResults.length > 0
  //       ? precomputedResults.reduce(
  //         (prev, curr) =>
  //           Math.abs(curr.width - selectedWidth) < Math.abs(prev.width - selectedWidth)
  //             ? curr
  //             : prev,
  //         precomputedResults[0]
  //       )
  //       : null;
  //   console.log("selected data", findDataFromWidth)
  //   if (findDataFromWidth) {
  //     setChartData(findDataFromWidth.chartData)
  //     setSelectedResult(findDataFromWidth);
  //   }
  // }, [selectedWidth]);

  if (interpolationData.length === 0) {
    return <CircularProgress />;
  }



  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, py: 2 }}>
      {loading ? (
        <CircularProgress />
      ) : (
        <>
          <Box sx={{ textAlign: 'center', mb: 1 }}>
            <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 0.5 }}>
              {selectedResult?.label || 'Custom Size'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {selectedResult?.width || 0} × {selectedResult?.height || 0} px
            </Typography>
          </Box>

          {chartData && selectedResult ? (
            <Box sx={{ 
              border: '2px solid #e0e0e0', 
              borderRadius: 2, 
              p: 1,
              backgroundColor: '#fafafa'
            }}>
              <Chart 
                dataset={chartData}
                originalDataset={chartData}
                width={selectedResult.width} 
                height={selectedResult.height} 
              />
            </Box>
          ) : (
            <Typography variant="body2" color="error">
              Debug: chartData={chartData?.length || 'null'}, selectedResult={selectedResult ? 'exists' : 'null'}
            </Typography>
          )}
          
          <Box sx={{ width: 800, mt: 2, mx: 'auto' }}>
            <Slider
              className="cross-device-slider"
              value={minWidth + maxWidth - selectedWidth}
              onChange={handleSliderChange}
              min={minWidth}
              max={maxWidth}
              step={10}
              marks={marks.map(m => ({
                value: minWidth + maxWidth - m.value,
                label: m.label
              })).filter(m => interpolationData.some(d => d.width === (minWidth + maxWidth - m.value)))}
              valueLabelDisplay="auto"
              valueLabelFormat={(value) => `${minWidth + maxWidth - value}px`}
              sx={{
                "& .MuiSlider-markLabel": {
                  fontSize: '0.75rem',
                  transform: 'translateY(8px)'
                },
              }}
            />
          </Box>
        </>
      )}
    </Box>
  );
};

export default InteractiveResizeChart;
