// Display selection component for choosing target device
import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import TabletIcon from '@mui/icons-material/Tablet';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import WatchIcon from '@mui/icons-material/Watch';

const DisplaySelector = ({ selectedDisplay, onSelectDisplay, disabled = false }) => {
  const displays = [
    {
      key: 'tablet',
      label: 'Tablet',
      icon: <TabletIcon sx={{ fontSize: 48 }} />,
      width: '1024px',
      description: 'Large screen device'
    },
    {
      key: 'mobile',
      label: 'Mobile',
      icon: <PhoneAndroidIcon sx={{ fontSize: 48 }} />,
      width: '375px',
      description: 'Phone-sized screen'
    },
    {
      key: 'smartwatch',
      label: 'Smartwatch',
      icon: <WatchIcon sx={{ fontSize: 48 }} />,
      width: '240px',
      description: 'Wearable device'
    }
  ];

  return (
    <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', textAlign: 'center' }}>
        Which display are you optimizing for?
      </Typography>
      <Typography variant="body2" sx={{ mb: 3, textAlign: 'center', color: '#666' }}>
        Select the target device for your chart configuration
      </Typography>

      <Box
        sx={{
          display: 'flex',
          gap: 2,
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}
      >
        {displays.map((display) => (
          <Button
            key={display.key}
            variant={selectedDisplay === display.key ? 'contained' : 'outlined'}
            onClick={() => onSelectDisplay(display.key)}
            disabled={disabled}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
              p: 3,
              minWidth: 160,
              minHeight: 180,
              border: selectedDisplay === display.key ? '3px solid' : '2px solid',
              borderColor: selectedDisplay === display.key ? 'primary.main' : 'grey.300',
              backgroundColor: selectedDisplay === display.key ? 'primary.main' : 'white',
              color: selectedDisplay === display.key ? 'white' : 'text.primary',
              '&:hover': {
                backgroundColor: selectedDisplay === display.key ? 'primary.dark' : 'grey.50',
                borderColor: 'primary.main',
              },
              transition: 'all 0.3s ease'
            }}
          >
            {display.icon}
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {display.label}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              {display.width}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.7rem' }}>
              {display.description}
            </Typography>
            {selectedDisplay === display.key && (
              <Typography variant="caption" sx={{ fontWeight: 'bold', mt: 1 }}>
                ✓ SELECTED
              </Typography>
            )}
          </Button>
        ))}
      </Box>
    </Paper>
  );
};

export default DisplaySelector;
