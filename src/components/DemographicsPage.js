import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Button,
  Alert
} from '@mui/material';

const DemographicsPage = ({ onNext, onBack }) => {
  const [demographics, setDemographics] = useState({
    gender: '',
    genderOther: '',
    age: '',
    education: '',
    educationOther: '',
    vizExpertise: ''
  });

  const [showValidation, setShowValidation] = useState(false);

  const handleChange = (field, value) => {
    setDemographics(prev => ({
      ...prev,
      [field]: value
    }));
    setShowValidation(false);
  };

  const handleNext = () => {
    // Validate required fields
    const isGenderValid = demographics.gender && (demographics.gender !== 'other' || demographics.genderOther.trim());
    const isEducationValid = demographics.education && (demographics.education !== 'other' || demographics.educationOther.trim());
    
    if (!isGenderValid || !demographics.age || !isEducationValid || !demographics.vizExpertise) {
      setShowValidation(true);
      // Scroll to top to show error
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Prepare data to pass
    const demographicData = {
      gender: demographics.gender === 'other' ? demographics.genderOther : demographics.gender,
      age: demographics.age,
      education: demographics.education === 'other' ? demographics.educationOther : demographics.education,
      vizExpertise: demographics.vizExpertise
    };

    onNext(demographicData);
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
          Demographics
        </Typography>
        
        <Typography variant="body1" paragraph sx={{ mt: 2, mb: 4, color: 'text.secondary' }}>
          Please provide some basic information about yourself. All responses are confidential.
        </Typography>

        {showValidation && (
          <Alert severity="error" sx={{ mb: 3 }}>
            Please answer all required questions before continuing.
          </Alert>
        )}

        {/* Question 1: Gender */}
        <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }} required>
          <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1rem' }}>
            What is your gender? *
          </FormLabel>
          <RadioGroup
            value={demographics.gender}
            onChange={(e) => handleChange('gender', e.target.value)}
          >
            <FormControlLabel value="Woman" control={<Radio />} label="Woman" />
            <FormControlLabel value="Man" control={<Radio />} label="Man" />
            <FormControlLabel value="Non-binary / Genderqueer / Third gender" control={<Radio />} label="Non-binary / Genderqueer / Third gender" />
            <FormControlLabel value="Genderfluid / Gender non-conforming" control={<Radio />} label="Genderfluid / Gender non-conforming" />
            <FormControlLabel value="Questioning" control={<Radio />} label="Questioning" />
            <FormControlLabel value="Prefer not to say" control={<Radio />} label="Prefer not to say" />
            <FormControlLabel value="other" control={<Radio />} label="Other (please specify)" />
          </RadioGroup>
          {demographics.gender === 'other' && (
            <TextField
              fullWidth
              value={demographics.genderOther}
              onChange={(e) => handleChange('genderOther', e.target.value)}
              placeholder="Please specify"
              variant="outlined"
              sx={{ mt: 1, ml: 4 }}
            />
          )}
        </FormControl>

        {/* Question 2: Age */}
        <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }} required>
          <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1rem' }}>
            What is your age? *
          </FormLabel>
          <RadioGroup
            value={demographics.age}
            onChange={(e) => handleChange('age', e.target.value)}
          >
            <FormControlLabel value="Under 18 years" control={<Radio />} label="Under 18 years" />
            <FormControlLabel value="18-24 years" control={<Radio />} label="18-24 years" />
            <FormControlLabel value="25-34 years" control={<Radio />} label="25-34 years" />
            <FormControlLabel value="35-44 years" control={<Radio />} label="35-44 years" />
            <FormControlLabel value="45-54 years" control={<Radio />} label="45-54 years" />
            <FormControlLabel value="55-64 years" control={<Radio />} label="55-64 years" />
            <FormControlLabel value="65 years or older" control={<Radio />} label="65 years or older" />
            <FormControlLabel value="Prefer not to say" control={<Radio />} label="Prefer not to say" />
          </RadioGroup>
        </FormControl>

        {/* Question 3: Education */}
        <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }} required>
          <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1rem' }}>
            What is the highest degree or level of education you have completed? *
          </FormLabel>
          <RadioGroup
            value={demographics.education}
            onChange={(e) => handleChange('education', e.target.value)}
          >
            <FormControlLabel value="Less than high school" control={<Radio />} label="Less than high school" />
            <FormControlLabel value="High school diploma or equivalent" control={<Radio />} label="High school diploma or equivalent" />
            <FormControlLabel value="Bachelor's degree or equivalent" control={<Radio />} label="Bachelor's degree or equivalent" />
            <FormControlLabel value="Master's degree or equivalent" control={<Radio />} label="Master's degree or equivalent" />
            <FormControlLabel value="Doctoral degree or equivalent" control={<Radio />} label="Doctoral degree or equivalent" />
            <FormControlLabel value="other" control={<Radio />} label="Other (please specify)" />
          </RadioGroup>
          {demographics.education === 'other' && (
            <TextField
              fullWidth
              value={demographics.educationOther}
              onChange={(e) => handleChange('educationOther', e.target.value)}
              placeholder="Please specify"
              variant="outlined"
              sx={{ mt: 1, ml: 4 }}
            />
          )}
        </FormControl>

        {/* Question 4: Visualization Expertise */}
        <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }} required>
          <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1rem' }}>
            How would you rate your expertise with data visualization? *
          </FormLabel>
          <RadioGroup
            value={demographics.vizExpertise}
            onChange={(e) => handleChange('vizExpertise', e.target.value)}
          >
            <FormControlLabel 
              value="Novice - Little to no experience" 
              control={<Radio />} 
              label="Novice - Little to no experience" 
            />
            <FormControlLabel 
              value="Beginner - Basic familiarity with common charts" 
              control={<Radio />} 
              label="Beginner - Basic familiarity with common charts" 
            />
            <FormControlLabel 
              value="Intermediate - Regular use of visualizations in work/studies" 
              control={<Radio />} 
              label="Intermediate - Regular use of visualizations in work/studies" 
            />
            <FormControlLabel 
              value="Advanced - Professional experience creating/analyzing visualizations" 
              control={<Radio />} 
              label="Advanced - Professional experience creating/analyzing visualizations" 
            />
            <FormControlLabel 
              value="Expert - Research or extensive professional work in visualization" 
              control={<Radio />} 
              label="Expert - Research or extensive professional work in visualization" 
            />
          </RadioGroup>
        </FormControl>

        {/* Navigation Buttons */}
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

export default DemographicsPage;
