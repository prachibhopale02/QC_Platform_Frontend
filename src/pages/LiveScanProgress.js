import React, { useState, useEffect, useRef } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Button,
  Grid,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  Stop as StopIcon,
  CheckCircleOutline as CheckedIcon,
  PlayArrow as ResumeIcon,
  ErrorOutline as ErrorIcon,
} from '@mui/icons-material';
import { scanService } from '../services/api';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const LiveScanProgress = ({ mode }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [scan, setScan] = useState(null);
  const [pages, setPages] = useState([]);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const pollInterval = useRef(null);

  const fetchProgress = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const res = await scanService.getScanDetails(id);
      if (res.success) {
        setScan(res.scan);
        setPages(res.pages);
        setIssues(res.issues);

        // Check if finished scanning
        const status = res.scan.status;
        if (status === 'completed' || status === 'failed' || status === 'stopped') {
          if (pollInterval.current) {
            clearInterval(pollInterval.current);
            pollInterval.current = null;
          }
          if (status === 'completed') {
            toast.success('Quality Control audit scan finished!');
          }
        }
      }
    } catch (err) {
      console.error('Error fetching scan progress:', err);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress(true);

    // Set polling check loop every 3 seconds
    pollInterval.current = setInterval(() => {
      fetchProgress();
    }, 3000);

    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, [id]);

  const handleStopScan = async () => {
    setCancelling(true);
    try {
      const res = await scanService.stopActiveScan(id);
      if (res.success) {
        toast.info('Scan stopped by user request');
        fetchProgress();
      }
    } catch (err) {
      toast.error('Failed to cancel active scan');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  const isRunning = scan?.status === 'running' || scan?.status === 'pending';

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>
            Live Audit Scan
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Crawler engine is indexing and checking your pages
          </Typography>
        </Box>

        <Box>
          {isRunning && (
            <Button
              variant="contained"
              color="error"
              onClick={handleStopScan}
              disabled={cancelling}
              startIcon={<StopIcon />}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Stop Audit Scan
            </Button>
          )}
          {!isRunning && (
            <Button
              variant="contained"
              color="success"
              onClick={() => navigate(`/report/${id}`)}
              startIcon={<CheckedIcon />}
              sx={{ textTransform: 'none', fontWeight: 600, bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
            >
              View Report Details
            </Button>
          )}
        </Box>
      </Box>

      {/* Audit Progress Metrics Card */}
      <Card
        sx={{
          borderRadius: '12px',
          border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
          bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
          boxShadow: 'none',
          p: 3,
          mb: 4,
        }}
      >
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 0.5 }}>
              Scan target: {scan?.url}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Status:{' '}
                <Box
                  component="span"
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: isRunning ? '#0288d1' : scan?.status === 'completed' ? '#2e7d32' : '#c62828',
                  }}
                >
                  {scan?.status}
                </Box>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pages Audited: {pages.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Issues Identified: {issues.length}
              </Typography>
            </Box>

            {isRunning && (
              <Box sx={{ width: '100%' }}>
                <LinearProgress color="primary" sx={{ height: 10, borderRadius: 5 }} />
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                  Running static content checks, scanning scripts, spelling and stylesheet models...
                </Typography>
              </Box>
            )}
          </Grid>
        </Grid>
      </Card>

      <Grid container spacing={3}>
        {/* Dynamic Pages Visited Log */}
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: '12px',
              border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
              bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
              boxShadow: 'none',
              p: 2.5,
              height: 450,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, fontFamily: "'Outfit', sans-serif" }}>
              Crawled Pages Logs
            </Typography>
            <Box sx={{ flexGrow: 1, overflowY: 'auto', pr: 1 }}>
              {pages.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Warming up engine queues...
                </Typography>
              ) : (
                pages.map((p, idx) => (
                  <Box key={p._id} sx={{ mb: 1.5, p: 1.5, borderRadius: '8px', bgcolor: mode === 'dark' ? '#122a46' : '#fcfcfc', border: mode === 'dark' ? 'none' : '1px solid #f0f0f0' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" noWrap sx={{ fontWeight: 600, maxWidth: '80%' }}>
                        {idx + 1}. {p.url}
                      </Typography>
                      <Box
                        component="span"
                        sx={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          px: 1,
                          py: 0.2,
                          borderRadius: '4px',
                          bgcolor: p.statusCode === 200 ? 'rgba(46, 125, 50, 0.15)' : 'rgba(198, 40, 40, 0.15)',
                          color: p.statusCode === 200 ? '#2e7d32' : '#c62828',
                        }}
                      >
                        {p.statusCode}
                      </Box>
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                      Latency: {p.responseTime}ms | SSL Check: {p.sslValid ? 'Valid' : 'Failed'}
                    </Typography>
                  </Box>
                ))
              )}
            </Box>
          </Card>
        </Grid>

        {/* Live Issues Caught Log */}
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: '12px',
              border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
              bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
              boxShadow: 'none',
              p: 2.5,
              height: 450,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, fontFamily: "'Outfit', sans-serif" }}>
              Identified QC Defects
            </Typography>
            <Box sx={{ flexGrow: 1, overflowY: 'auto', pr: 1 }}>
              {issues.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No issues found yet...
                </Typography>
              ) : (
                issues.map((issue) => (
                  <Box
                    key={issue._id}
                    sx={{
                      mb: 1.5,
                      p: 1.5,
                      borderRadius: '8px',
                      borderLeft: '4px solid',
                      borderLeftColor:
                        issue.severity === 'critical' || issue.severity === 'high' ? '#c62828' : '#e65100',
                      bgcolor: mode === 'dark' ? '#122a46' : '#fcfcfc',
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#00ccb4' }}>
                        [{issue.type.toUpperCase()}]
                      </Typography>
                      <Box
                        component="span"
                        sx={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color:
                            issue.severity === 'critical'
                              ? '#c62828'
                              : issue.severity === 'high'
                              ? '#e53935'
                              : '#fb8c00',
                        }}
                      >
                        {issue.severity}
                      </Box>
                    </Box>
                    <Typography variant="body2" sx={{ my: 0.5 }}>
                      {issue.message}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Page: {issue.url}
                    </Typography>
                  </Box>
                ))
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default LiveScanProgress;
