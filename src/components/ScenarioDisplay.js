// Scenario display component for user evaluation study
import React from 'react';
import { Box, Typography, Paper, Collapse, IconButton } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

const ScenarioDisplay = ({ scenarioNumber, scenarioText, dataset, isCollapsible = true, className = '' }) => {
  const [expanded, setExpanded] = React.useState(true);

  return (
    <Paper
      className={className}
      elevation={2}
      sx={{
        p: 3,
        mb: 3,
        backgroundColor: '#f5f7fa',
        border: '2px solid #3f51b5',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#3f51b5', mb: 1 }}>
            Scenario {scenarioNumber}
          </Typography>
          <Typography variant="subtitle2" sx={{ color: '#666', mb: 2 }}>
            Dataset: {dataset}
          </Typography>
        </Box>
        {isCollapsible && (
          <IconButton
            onClick={() => setExpanded(!expanded)}
            sx={{ ml: 2 }}
            aria-label={expanded ? 'collapse' : 'expand'}
          >
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        )}
      </Box>

      <Collapse in={expanded}>
        <Typography variant="body1" sx={{ lineHeight: 1.8, color: '#333' }}>
          {scenarioText}
        </Typography>
      </Collapse>
    </Paper>
  );
};

export default ScenarioDisplay;
