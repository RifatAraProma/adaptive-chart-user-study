import React, { useState } from 'react';
import { Box, Typography, Button, Paper, Checkbox, FormControlLabel, Alert } from '@mui/material';

const ConsentForm = ({ onNext, onBack }) => {
  const [consentGiven, setConsentGiven] = useState(false);
  const [showError, setShowError] = useState(false);

  const handleNext = () => {
    if (consentGiven) {
      onNext();
    } else {
      setShowError(true);
    }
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
          Informed Consent Form
        </Typography>

        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 4, fontWeight: 500 }}>
          Study Title
        </Typography>
        <Typography variant="body1" paragraph>
          Adaptive Line Charts Study
        </Typography>

        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, fontWeight: 500 }}>
          Purpose
        </Typography>
        <Typography variant="body1" paragraph>
          The purpose of this study is to understand how users make decisions when creating adaptive visualizations for different device sizes and to evaluate different simplification methods and interface features.
        </Typography>

        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, fontWeight: 500 }}>
          Procedures
        </Typography>
        <Typography variant="body1" paragraph>
          If you agree to participate, you will:
        </Typography>
        <Box component="ol" sx={{ pl: 3, mb: 2 }}>
          <li>
            <Typography variant="body1">
              Complete a brief demographics questionnaire
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              Complete 3 tutorial scenarios to familiarize yourself with the interface
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              Complete 9 main study scenarios involving different datasets
            </Typography>
          </li>
          <li>
            <Typography variant="body1">
              Complete a post-study questionnaire about your experience
            </Typography>
          </li>
        </Box>
        <Typography variant="body1" paragraph>
          Your screen and audio will be recorded during the study. The entire study will take approximately 45-60 minutes.
        </Typography>

        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, fontWeight: 500 }}>
          Risks and Benefits
        </Typography>
        <Typography variant="body1" paragraph>
          There are no anticipated risks beyond those encountered in everyday computer use. You may gain insight into visualization design for multiple devices.
        </Typography>

        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, fontWeight: 500 }}>
          Confidentiality
        </Typography>
        <Typography variant="body1" paragraph>
          All data collected will be kept confidential. Your recordings and responses will be assigned a participant ID and stored securely. Only authorized research team members will have access to the data.
        </Typography>

        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, fontWeight: 500 }}>
          Voluntary Participation
        </Typography>
        <Typography variant="body1" paragraph>
          Your participation is completely voluntary. You may withdraw at any time without penalty by closing your browser.
        </Typography>

        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 4, fontWeight: 500 }}>
          Consent
        </Typography>
        <Typography variant="body1" paragraph>
          By checking the box below and clicking Next, you acknowledge that:
        </Typography>
        <Box component="ul" sx={{ pl: 3, mb: 3 }}>
          <li>
            <Typography variant="body1">You are at least 18 years old</Typography>
          </li>
          <li>
            <Typography variant="body1">You have read and understood this consent form</Typography>
          </li>
          <li>
            <Typography variant="body1">You agree to participate in this study</Typography>
          </li>
          <li>
            <Typography variant="body1">You consent to having your screen and audio recorded</Typography>
          </li>
        </Box>

        {showError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            Please check the consent box to continue with the study.
          </Alert>
        )}

        <FormControlLabel
          control={
            <Checkbox
              checked={consentGiven}
              onChange={(e) => {
                setConsentGiven(e.target.checked);
                if (e.target.checked) {
                  setShowError(false);
                }
              }}
              color="primary"
            />
          }
          label={
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              I have read and understood the consent form and agree to participate in this study
            </Typography>
          }
          sx={{ mb: 3 }}
        />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleNext}
            sx={{ px: 6, py: 1.5 }}
          >
            Next
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default ConsentForm;
