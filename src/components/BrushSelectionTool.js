import React from "react";
import { Box, Typography, ToggleButton, ToggleButtonGroup, Tooltip } from "@mui/material";
import TouchAppIcon from "@mui/icons-material/TouchApp";
import TrendingUpTwoToneIcon from "@mui/icons-material/TrendingUpTwoTone";
import TrendingDownTwoToneIcon from "@mui/icons-material/TrendingDownTwoTone";
import AutoFixHigh from "@mui/icons-material/AutoFixHigh";

const BrushSelectionTool = ({ selectionMode, setSelectionMode, chartHeight }) => {
  return (
    <Box
      className="point-selection-feature"
      sx={{
        // Set a fixed width for better visibility
        width: 180,
        // Fixed height to prevent truncation on small devices
        height: 300,
        display: "flex",
        flexDirection: "column",
        borderRadius: 1,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      {/* Toggle Buttons fill all vertical space */}
      <ToggleButtonGroup
        orientation="vertical"
        value={selectionMode}
        exclusive
        onChange={(event, newMode) => {
          if (newMode) setSelectionMode(newMode);
        }}
        sx={{
          flex: 1,              // Occupies all vertical space
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Tooltip title="Point Selection">
          <ToggleButton value="point" className="brush-tool-point" sx={{ flex: 1 }}>
            <TouchAppIcon fontSize="small" sx={{ color: "blue" }} />
          </ToggleButton>
        </Tooltip>

        <Tooltip title="Brush Peaks">
          <ToggleButton value="brush_peak" className="brush-tool-peak" sx={{ flex: 1 }}>
            <TrendingUpTwoToneIcon fontSize="small" sx={{ color: "green" }} />
          </ToggleButton>
        </Tooltip>

        <Tooltip title="Brush Valleys">
          <ToggleButton value="brush_valley" className="brush-tool-valley" sx={{ flex: 1 }}>
            <TrendingDownTwoToneIcon fontSize="small" sx={{ color: "orange" }} />
          </ToggleButton>
        </Tooltip>

        <Tooltip title="Erase Points">
          <ToggleButton value="erase" className="brush-tool-erase" sx={{ flex: 1 }}>
            <AutoFixHigh fontSize="small" sx={{ color: "hotpink" }} />
          </ToggleButton>
        </Tooltip>
      </ToggleButtonGroup>
    </Box>
  );
};

export default BrushSelectionTool;
