import React, { useState } from 'react';
import { Box, Typography, Button, Paper, TextField, Alert } from '@mui/material';

const IntroductionPage = ({ onNext }) => {
  const [prolificId, setProlificId] = useState('');
  const [showError, setShowError] = useState(false);

  const handleNext = () => {
    if (prolificId.trim() === '') {
      setShowError(true);
      return;
    }
    onNext(prolificId.trim());
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        padding: 3,
        backgroundColor: '#f5f5f5'
      }}
    >
      <Paper
        elevation={3}
        sx={{
          maxWidth: 800,
          padding: 4,
          margin: 'auto'
        }}
      >
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          Welcome to the Adaptive Line Charts Study
        </Typography>
        
        <Typography variant="body1" paragraph sx={{ mt: 3 }}>
          Thank you for participating in our research study!
        </Typography>

        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 4, fontWeight: 500 }}>
          Study Overview
        </Typography>

        <Typography variant="body1" paragraph>
          In this study, you will be creating simplified line chart visualizations that work across different device sizes (tablet, mobile, and smartwatch). You will:
        </Typography>

        <Box component="ol" sx={{ pl: 3, mb: 3 }}>
          <li>
            <Typography variant="body1">
              Complete <strong>3 tutorial scenarios</strong> (T1-T3) to learn the interface
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              Complete <strong>9 main study scenarios</strong> across different data types
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              Answer a <strong>post-study survey</strong> about your experience
            </Typography>
          </li>
        </Box>

        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 4, fontWeight: 500 }}>
          What to Expect
        </Typography>

        <Box component="ul" sx={{ pl: 3, mb: 3 }}>
          <li>
            <Typography variant="body1">
              <strong>Duration:</strong> Approximately 30 minutes
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              <strong>Recording:</strong> Your screen and audio will be recorded during the study
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              <strong>Think Aloud:</strong> Please verbalize your thoughts as you work through each scenario
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              <strong>No Right Answers:</strong> We're interested in understanding your decision-making process
            </Typography>
          </li>
        </Box>

        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 4, fontWeight: 500 }}>
          Your Task
        </Typography>

        <Typography variant="body1" paragraph>
          For each scenario, you will:
        </Typography>

        <Box component="ul" sx={{ pl: 3, mb: 4 }}>
          <li>
            <Typography variant="body1">
              View original data on a tablet, mobile and smartwatch-sized display
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              Choose and adjust simplification methods
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              Preview the results on displays
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              Make selections that you think work best for each device sizes
            </Typography>
          </li>
        </Box>

        <Box sx={{ mt: 4, mb: 3 }}>
          <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 500 }}>
            Participant Information
          </Typography>
          
          {showError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              Please enter your Prolific ID to continue.
            </Alert>
          )}

          <TextField
            fullWidth
            required
            label="Prolific ID"
            value={prolificId}
            onChange={(e) => {
              setProlificId(e.target.value);
              if (e.target.value.trim() !== '') {
                setShowError(false);
              }
            }}
            placeholder="Enter your Prolific ID"
            error={showError}
            helperText="This ID will be used to track your responses"
            sx={{ mb: 2 }}
          />
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleNext}
            sx={{ 
              px: 6, 
              py: 1.5,
              fontSize: '1.1rem'
            }}
          >
            Next
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default IntroductionPage;
