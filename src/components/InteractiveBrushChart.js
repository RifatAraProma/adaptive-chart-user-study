// src/components/InteractiveBrushChart.js
import React, { useState, useEffect, useRef, useMemo } from "react";
import embed from "vega-embed";

const InteractiveBrushChart = ({ dataset, width, height, onSelectPoints, selectionMode, priorityPoints = [] }) => {
  const [displayedPoints, setDisplayedPoints] = useState([...priorityPoints]);
  const [vegaView, setVegaView] = useState(null);
  const debounceTimerRef = useRef(null);
  const chartRef = useRef(null);
  const [chartWidth, setChartWidth] = useState(width);
  const [chartHeight, setChartHeight] = useState(height);

  const vegaSpec = useMemo(() => ({
    "width": width,
    "height": height,
    "layer": [
      {
        "data": { values: dataset },
        "encoding": {
          "x": { "field": "x", "type": "quantitative" },
          "y": { "field": "y", "type": "quantitative" }
        },
        "mark": "line"
      },
      {
        "data": { values: dataset },
        "params": [
          {
            "name": "brush",
            "select": { "type": "interval", "encodings": ["x", "y"] }
          },
          {
            "name": "clicked",
            "select": { "type": "point", "on": "click", "nearest": true, "fields": ["x", "y"] }
          },
          {
            "name": "hoverPoint",
            "select": { 
              "type": "point", 
              "on": selectionMode === "point" ? "pointerover{300}" : null,  // Throttle to every 300ms
              "nearest": true, 
              "fields": ["x", "y"] 
            }
          }
        ],
        "mark": { "type": "circle", "tooltip": true },
        "encoding": {
          "x": { "field": "x", "type": "quantitative" },
          "y": { "field": "y", "type": "quantitative" },
          "opacity": {
            "condition": [
              { "test": { "param": "brush", "empty": false }, "value": 1 },
              ...(selectionMode === "point" ? [{ "test": { "param": "hoverPoint", "empty": false }, "value": 1 }] : [])
            ],
            "value": 0,
          },
          "size": {
            "condition": [
              { "test": { "param": "brush", "empty": false }, "value": 2 },
              ...(selectionMode === "point" ? [{ "test": { "param": "hoverPoint", "empty": false }, "value": 120 }] : [])
            ],
            "value": 100
          },
          "color": {
            "condition": [
              { "test": { "param": "brush", "empty": false }, "value": "orange" },
              ...(selectionMode === "point" ? [{ "test": { "param": "hoverPoint", "empty": false }, "value": "orange" }] : [])
            ],
            "value": "blue"
          },
        }
      },
      {
        "data": { values: displayedPoints },
        "mark": { "type": "circle" },
        "encoding": {
          "x": { "field": "x", "type": "quantitative" },
          "y": { "field": "y", "type": "quantitative" },
          "opacity": {
            "value": 1,
          },
          "size": {
            "value": selectionMode === "erase" ? 120 : 50
          },
          "color": {
            "value": "red"
          },
        }
      },

    ]
  }), [width, height, dataset, displayedPoints, selectionMode]);

  // Helper: Get all points in the brushed area
  const getPointsInBrush = (brushSelection, data) => {
    if (!Array.isArray(data)) {
      try {
        if (typeof data === "string") {
          const parsed = JSON.parse(data);
          data = Array.isArray(parsed) ? parsed : [parsed];
        } else {
          data = [data];
        }
      } catch (err) {
        console.warn("Failed to parse data as JSON; wrapping in array:", err);
        data = [data];
      }
    }
    
    let filteredData = [];
    if (brushSelection && brushSelection.x && brushSelection.y) {
      filteredData = data.filter(
        (d) =>
          d.x >= brushSelection.x[0] &&
          d.x <= brushSelection.x[1] &&
          d.y >= brushSelection.y[0] &&
          d.y <= brushSelection.y[1]
      );
    } else if (brushSelection && Array.isArray(brushSelection) && brushSelection.length === 2) {
      filteredData = data.filter(
        (d) => d.x >= brushSelection[0] && d.x <= brushSelection[1]
      );
    }
    return filteredData;
  };

  // Helper: Get the point with max Y in the brushed area
  const getMaxYPoint = (brushSelection, data) => {
    const pointsInBrush = getPointsInBrush(brushSelection, data);
    if (pointsInBrush.length === 0) return null;
    
    return pointsInBrush.reduce((max, point) => 
      point.y > max.y ? point : max
    , pointsInBrush[0]);
  };

  // Helper: Get the point with min Y in the brushed area
  const getMinYPoint = (brushSelection, data) => {
    const pointsInBrush = getPointsInBrush(brushSelection, data);
    if (pointsInBrush.length === 0) return null;
    
    return pointsInBrush.reduce((min, point) => 
      point.y < min.y ? point : min
    , pointsInBrush[0]);
  };


  useEffect(() => {
    setChartWidth(width);
  }, [width]);

  useEffect(() => {
    setChartHeight(height);
  }, [height]);

  // Listen for brush changes; use a debounce to add the selected point once the user stops interacting.
  useEffect(() => {
    if (vegaView) {
      const handleBrushSelection = () => {
        const brushSelection = vegaView.signal("brush");
        
        if (!brushSelection || (!brushSelection.x && !brushSelection.y)) {
          return;
        }
        
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
        
        // Wait for user to finish drawing the brush rectangle
        debounceTimerRef.current = setTimeout(() => {
          let point = null;
          if (selectionMode === "brush_peak") {
            point = getMaxYPoint(brushSelection, dataset);
          } else if (selectionMode === "brush_valley") {
            point = getMinYPoint(brushSelection, dataset);
          }
          
          if (point) {
            setDisplayedPoints((prevPoints) => {
              const exists = prevPoints.some(p => p.x === point.x && p.y === point.y);
              if (!exists) {
                return [...prevPoints, point];
              }
              return prevPoints;
            });
          }
          
          // Clear the brush selection so the grey triangle disappears
          vegaView.signal("brush", null);
          vegaView.runAsync();
        }, 500);
      };

      const handlePointClick = () => {
        const clickedData = vegaView.signal("clicked");
        if (clickedData && clickedData.x && clickedData.y) {
          const point = { x: clickedData.x[0], y: clickedData.y[0] };
          
          if (selectionMode === "point") {
            setDisplayedPoints((prevPoints) => {
              const exists = prevPoints.some(p => p.x === point.x && p.y === point.y);
              if (!exists) {
                return [...prevPoints, point];
              }
              return prevPoints;
            });
          } else if (selectionMode === "erase") {
            setDisplayedPoints((prevPoints) => {
              return prevPoints.filter(p => !(p.x === point.x && p.y === point.y));
            });
          }
        }
      };

      vegaView.addSignalListener("brush", handleBrushSelection);
      vegaView.addSignalListener("clicked", handlePointClick);
      
      return () => {
        vegaView.removeSignalListener("brush", handleBrushSelection);
        vegaView.removeSignalListener("clicked", handlePointClick);
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
      };
    }
  }, [vegaView, dataset, selectionMode]);

  // Notify parent of point selection changes
  useEffect(() => {
    if (onSelectPoints) {
      onSelectPoints(displayedPoints);
    }
  }, [displayedPoints]); // Removed onSelectPoints from dependencies to prevent infinite loop

  // Embed the Vega chart - only re-embed when vegaSpec changes
  useEffect(() => {
    if (chartRef.current) {
      embed(chartRef.current, vegaSpec, { actions: false }).then((result) => {
        setVegaView(result.view);
      });
    }
  }, [vegaSpec]); // Only depend on vegaSpec which is memoized

  return (
    <div ref={chartRef} key={`chart-${chartWidth}-${chartHeight}`} />
  );
};

export default InteractiveBrushChart;
