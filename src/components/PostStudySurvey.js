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

const PostStudySurvey = ({ onSubmit }) => {
  const [responses, setResponses] = useState({
    helpfulSetup: '',
    overallStrategy: '',
    singleAlgoExperience: '',
    multipleChoiceExperience: '',
    pointSelectionExperience: '',
    additionalComments: ''
  });

  const [showValidation, setShowValidation] = useState(false);

  const handleChange = (field, value) => {
    setResponses(prev => ({
      ...prev,
      [field]: value
    }));
    setShowValidation(false);
  };

  const handleSubmit = () => {
    // Validate required fields
    if (!responses.helpfulSetup || !responses.overallStrategy) {
      setShowValidation(true);
      return;
    }

    onSubmit(responses);
  };

  return (
    <Paper elevation={2} sx={{ p: 4, maxWidth: 900, mx: 'auto' }}>
      <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold' }}>
        Post-Study Survey
      </Typography>
      <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
        Thank you for completing all scenarios! Please answer the following questions about your experience.
      </Typography>

      {showValidation && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Please answer all required questions before submitting.
        </Alert>
      )}

      {/* Question 1: Most Helpful Setup */}
      <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }} required>
        <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1rem' }}>
          1. Which setup did you find most helpful for creating cross-device visualizations? *
        </FormLabel>
        <RadioGroup
          value={responses.helpfulSetup}
          onChange={(e) => handleChange('helpfulSetup', e.target.value)}
        >
          <FormControlLabel 
            value="single" 
            control={<Radio />} 
            label="Single option (only one simplification method available)" 
          />
          <FormControlLabel 
            value="multiple" 
            control={<Radio />} 
            label="Multiple options (choose from different simplification methods)" 
          />
          <FormControlLabel 
            value="pointSelection" 
            control={<Radio />} 
            label="Multiple options with point selection (ability to manually select important points)" 
          />
        </RadioGroup>
      </FormControl>

      {/* Question 2: Overall Strategy */}
      <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }} required>
        <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1rem' }}>
          2. Describe your overall strategy for creating cross-device visualizations. What factors did you consider when making your selections? *
        </FormLabel>
        <TextField
          multiline
          rows={6}
          fullWidth
          value={responses.overallStrategy}
          onChange={(e) => handleChange('overallStrategy', e.target.value)}
          placeholder="Please describe your approach, decision-making process, and what you prioritized..."
          variant="outlined"
        />
      </FormControl>

      {/* Question 3: Single Option Experience */}
      <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }}>
        <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1rem' }}>
          3. How did you feel about scenarios with only a single simplification option?
        </FormLabel>
        <TextField
          multiline
          rows={4}
          fullWidth
          value={responses.singleAlgoExperience}
          onChange={(e) => handleChange('singleAlgoExperience', e.target.value)}
          placeholder="What were the advantages or limitations of having only one option?"
          variant="outlined"
        />
      </FormControl>

      {/* Question 4: Multiple Choice Experience */}
      <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }}>
        <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1rem' }}>
          4. How did having multiple simplification options affect your decision-making?
        </FormLabel>
        <TextField
          multiline
          rows={4}
          fullWidth
          value={responses.multipleChoiceExperience}
          onChange={(e) => handleChange('multipleChoiceExperience', e.target.value)}
          placeholder="Did having choices help or complicate the process? How did you compare options?"
          variant="outlined"
        />
      </FormControl>

      {/* Question 5: Point Selection Experience */}
      <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }}>
        <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1rem' }}>
          5. How useful was the ability to manually select important points?
        </FormLabel>
        <TextField
          multiline
          rows={4}
          fullWidth
          value={responses.pointSelectionExperience}
          onChange={(e) => handleChange('pointSelectionExperience', e.target.value)}
          placeholder="When did you use this feature? How did it impact your confidence in the results?"
          variant="outlined"
        />
      </FormControl>

      {/* Question 6: Additional Comments */}
      <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }}>
        <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1rem' }}>
          6. Any additional comments or suggestions?
        </FormLabel>
        <TextField
          multiline
          rows={4}
          fullWidth
          value={responses.additionalComments}
          onChange={(e) => handleChange('additionalComments', e.target.value)}
          placeholder="Share any other thoughts about your experience..."
          variant="outlined"
        />
      </FormControl>

      {/* Submit Button */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <Button
          variant="contained"
          size="large"
          onClick={handleSubmit}
          sx={{ px: 6, py: 1.5 }}
        >
          Submit Survey
        </Button>
      </Box>
    </Paper>
  );
};

export default PostStudySurvey;
