// src/components/InteractiveChart.js
import React, { useState, useEffect, useRef } from "react";
import embed from "vega-embed";


const InteractiveChart = ({ dataset, width, height, onSelectPoints, priorityPoints = [] }) => {
  const [displayedPoints, setDisplayedPoints] = useState([...priorityPoints]);
  const [vegaView, setVegaView] = useState(null);
  const [chartWidth, setChartWidth] = useState(width);
  const [chartHeight, setChartHeight] = useState(height);
  const chartRef = useRef(null);

  const vegaSpec = {
    "width": chartWidth,
    "height": chartHeight,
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
            "name": "hover",
            "select": { "type": "point", "on": "pointerover", "clear": "pointerout" }
          },
          {
            "name": "clicked",
            "select": { "type": "point", "on": "click", "nearest": true, "fields": ["x", "y"] }
          }
        ],
        "mark": { "type": "circle", "tooltip": true },
        "encoding": {
          "x": { "field": "x", "type": "quantitative" },
          "y": { "field": "y", "type": "quantitative" },
          "opacity": {
            "condition": { "test": { "param": "hover", "empty": false }, "value": 1 },
            "value": 0,
          },
          "size": {
            "condition": { "test": { "param": "hover", "empty": false }, "value": 48 },
            "value": 100
          },
          "color": {
            "condition": { "test": { "param": "clicked", "empty": false }, "value": "red" },
            "value": "orange"
          },
        }
      },
      {
        "data": { values: displayedPoints },
        "mark": { "type": "circle"},
        "encoding": {
          "x": { "field": "x", "type": "quantitative" },
          "y": { "field": "y", "type": "quantitative" },
          "opacity": {
            "value": 1,
          },
          "size": {
            "value": 50
          },
          "color": {
            "value": "red"
          },
        }
      },
      
    ]
  };

  useEffect(() => {
    setChartWidth(width);
  }, [width]);
  
  useEffect(() => {
    setChartHeight(height);
  }, [height]);

  useEffect(() => {
    if (vegaView) {
      const handleSelection = () => {
        const clickedData = vegaView.signal("clicked");
        if (clickedData) { 
          setDisplayedPoints((prevPoints) => {
            const updatedPoints = [...prevPoints, {'x': clickedData['x'][0], 'y': clickedData['y'][0]}];
            return updatedPoints;
          });
        }
      };
  
      vegaView.addSignalListener("clicked", handleSelection);
      return () => vegaView.removeSignalListener("clicked", handleSelection);
    }
  }, [vegaView]);

  useEffect(() => {
    onSelectPoints(displayedPoints);
  }, [displayedPoints, onSelectPoints]);

  useEffect(() => {
    if (chartRef.current) {
      embed(chartRef.current, vegaSpec, { actions: false }).then((result) => {
        setVegaView(result.view);
      });
    }
  }, [vegaSpec, dataset, chartWidth, chartHeight]);

  return <div ref={chartRef} key={`chart-${chartWidth}-${chartHeight}`} />;

};

export default InteractiveChart;
