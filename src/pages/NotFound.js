import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Home as HomeIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        p: 3,
      }}
    >
      <Typography
        variant="h1"
        sx={{
          fontSize: '8rem',
          fontWeight: 900,
          color: '#00ccb4',
          fontFamily: "'Outfit', sans-serif",
          lineHeight: 1,
          mb: 2,
        }}
      >
        404
      </Typography>
      <Typography
        variant="h4"
        sx={{
          fontWeight: 700,
          fontFamily: "'Outfit', sans-serif",
          mb: 1.5,
        }}
      >
        Page Not Found
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 500 }}>
        The path you are looking for has been moved, renamed, or is temporarily unavailable. Let's head back home.
      </Typography>
      <Button
        variant="contained"
        startIcon={<HomeIcon />}
        onClick={() => navigate('/')}
        sx={{
          bgcolor: '#00ccb4',
          color: '#0a192f',
          fontWeight: 700,
          px: 4,
          py: 1.5,
          textTransform: 'none',
          borderRadius: '8px',
          '&:hover': { bgcolor: '#00b39e' },
        }}
      >
        Back to Dashboard
      </Button>
    </Box>
  );
};

export default NotFound;
