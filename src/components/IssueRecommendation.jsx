import React from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

const IssueRecommendation = ({ recommendation }) => {
  const copy = () => navigator.clipboard.writeText(recommendation || '');
  return (
    <Box sx={{ bgcolor: '#f4f6f8', p: 2, borderRadius: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="subtitle2">Recommendation</Typography>
        <IconButton size="small" onClick={copy}><ContentCopyIcon fontSize="small" /></IconButton>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{recommendation}</Typography>
    </Box>
  );
};

export default IssueRecommendation;
