// src/components/EraseChart.js
import React, { useState, useEffect, useRef, useMemo } from "react";
import embed from "vega-embed";

const EraseChart = ({ dataset, width, height, onRemovePoint, priorityPoints = [] }) => {
  // Initialize selectedPoints with the externally provided priority points.
  const [selectedPoints, setSelectedPoints] = useState(priorityPoints);
  const [vegaView, setVegaView] = useState(null);
  const [chartWidth, setChartWidth] = useState(width);
  const [chartHeight, setChartHeight] = useState(height);
  const chartRef = useRef(null);

  // The VegaLite spec draws:
  // 1. The dataset line with low opacity.
  // 2. The selected (priority) points as large red circles with a click selection.
  const vegaSpec = useMemo(() => ({
    width: chartWidth,
    height: chartHeight,
    layer: [
      {
        // Main dataset line with low opacity.
        data: { values: dataset },
        mark: "line",
        encoding: {
          x: { field: "x", type: "quantitative" },
          y: { field: "y", type: "quantitative" },
          opacity: { value: 0.3 },
        },
      },
      {
        // Priority/selected points.
        data: { values: selectedPoints },
        // Enable click-based selection on these points.
        params: [
          {
            name: "clicked",
            select: { type: "point", on: "click", nearest: true, fields: ["x", "y"] },
          },
        ],
        mark: { type: "circle" },
        encoding: {
          x: { field: "x", type: "quantitative" },
          y: { field: "y", type: "quantitative" },
          size: { value: 100 },
          color: { value: "red" },
          opacity: { value: 1 },
        },
      },
    ],
  }), [chartWidth, chartHeight, dataset, selectedPoints]);

  useEffect(() => {
    setChartWidth(width);
  }, [width]);

  useEffect(() => {
    setChartHeight(height);
  }, [height]);

  // When a point is clicked, remove it from the selection.
  useEffect(() => {
    if (vegaView) {
      const handleClick = () => {
        const clickedData = vegaView.signal("clicked");
        if (clickedData) {
          const epsilon = 0.001; // tolerance for floating-point comparisons
          setSelectedPoints((prevPoints) =>
            prevPoints.filter(
              (pt) =>
                !(Math.abs(pt.x - clickedData.x) < epsilon &&
                  Math.abs(pt.y - clickedData.y) < epsilon)
            )
          );
        }
      };

      vegaView.addSignalListener("clicked", handleClick);
      return () => {
        vegaView.removeSignalListener("clicked", handleClick);
      };
    }
  }, [vegaView]);

  // Pass updated priority points upward.
  useEffect(() => {
    onRemovePoint(selectedPoints);
  }, [selectedPoints]); // Removed onRemovePoint to prevent infinite loop

  // Embed the Vega chart - only re-embed when vegaSpec changes
  useEffect(() => {
    if (chartRef.current) {
      embed(chartRef.current, vegaSpec, { actions: false }).then((result) => {
        setVegaView(result.view);
      });
    }
  }, [vegaSpec]); // Only depend on vegaSpec which is memoized

  return <div ref={chartRef} key={`chart-${chartWidth}-${chartHeight}`} />;
};

export default EraseChart;
