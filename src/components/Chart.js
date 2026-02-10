// src/components/Chart.js
import React, { useEffect, useState, useRef } from "react";
import embed from "vega-embed";

const Chart = ({ dataset, originalDataset, width, height }) => {
  const [chartWidth, setChartWidth] = useState(width);
  const [chartHeight, setChartHeight] = useState(height);
  const chartRef = useRef(null);

  // Calculate y-axis domain from original dataset to ensure consistent scale
  const yDomain = React.useMemo(() => {
    if (!originalDataset || originalDataset.length === 0) return undefined;
    const yValues = originalDataset.map(d => d.y);
    return [Math.min(...yValues), Math.max(...yValues)];
  }, [originalDataset]);

  const vegaSpec = {
    width: chartWidth,
    height: chartHeight,
    layer: [
      {
        // background layer: original data in light grey
        data: { values: originalDataset },
        mark: {
          type: "line",
          color: "#ccc",
          strokeWidth: 1
        },
        encoding: {
          x: { field: "x", type: "quantitative" },
          y: { 
            field: "y", 
            type: "quantitative",
            scale: yDomain ? { domain: yDomain } : undefined
          }
        }
      },
      {
        // foreground layer: main dataset in default color
        data: { values: dataset },
        mark: {
          type: "line",
          strokeWidth: 2
        },
        encoding: {
          x: { field: "x", type: "quantitative" },
          y: { 
            field: "y", 
            type: "quantitative",
            scale: yDomain ? { domain: yDomain } : undefined
          },
          tooltip: [
            { field: "x", type: "quantitative", title: "X" },
            { field: "y", type: "quantitative", title: "Y" }
          ]
        }
      }
    ]
  };

  useEffect(() => {
    setChartWidth(width);
  }, [width]);

  useEffect(() => {
    setChartHeight(height);
  }, [height]);

  useEffect(() => {
    if (chartRef.current) {
      embed(chartRef.current, vegaSpec, { actions: false });
    }
  }, [vegaSpec, dataset, originalDataset, chartWidth, chartHeight]);

  return <div ref={chartRef} />;
};

export default Chart;
