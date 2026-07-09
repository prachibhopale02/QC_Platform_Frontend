import React from 'react';
import { Card, CardContent, Box, Typography, Divider } from '@mui/material';

const IssueCard = ({ issue, onClick }) => {
  return (
    <Card onClick={() => onClick(issue)} sx={{ cursor: 'pointer' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{issue.issueType || issue.type}</Typography>
            <Typography variant="body2" color="text.secondary">{issue.pageUrl}</Typography>
          </Box>
          <Box sx={{ fontWeight: 800 }}>{issue.severity}</Box>
        </Box>

        <Divider sx={{ my: 1 }} />
        <Typography variant="body2">{issue.recommendation}</Typography>
      </CardContent>
    </Card>
  );
};

export default IssueCard;
