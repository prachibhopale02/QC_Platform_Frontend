import React from 'react';
import { Box } from '@mui/material';

const IssueScreenshot = ({ src, alt }) => {
  if (!src) return null;
  return (
    <Box sx={{ width: '100%', textAlign: 'center' }}>
      <img src={src.startsWith('http') ? src : `${process.env.REACT_APP_API_BASE || 'http://localhost:5006'}/${src}`} alt={alt || 'screenshot'} style={{ maxWidth: '100%', borderRadius: 6 }} />
    </Box>
  );
};

export default IssueScreenshot;
