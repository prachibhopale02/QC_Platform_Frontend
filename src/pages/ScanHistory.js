import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Grid,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  CompareArrows as CompareIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { scanService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const ScanHistory = ({ mode }) => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Compare scan selection
  const [selectedScans, setSelectedScans] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareData, setCompareData] = useState(null);

  const fetchHistory = async () => {
    try {
      const res = await scanService.getScanHistory();
      if (res.success) {
        setHistory(res.history);
      } else {
        toast.error(res.message || 'Failed to fetch scan history');
      }
    } catch (err) {
      toast.error('Network error loading history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSelectScan = (id) => {
    if (selectedScans.includes(id)) {
      setSelectedScans(selectedScans.filter((x) => x !== id));
    } else {
      if (selectedScans.length >= 2) {
        toast.warn('You can select a maximum of two scans for comparison.');
        return;
      }
      setSelectedScans([...selectedScans, id]);
    }
  };

  const handleCompare = () => {
    if (selectedScans.length !== 2) {
      toast.error('Please select exactly two scans to compare.');
      return;
    }

    const scan1 = history.find((x) => x._id === selectedScans[0]);
    const scan2 = history.find((x) => x._id === selectedScans[1]);

    if (!scan1 || !scan2) return;

    setCompareData({ scan1, scan2 });
    setCompareOpen(true);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>
            Scan History
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View details and compare telemetry metrics across your audits
          </Typography>
        </Box>

        {selectedScans.length === 2 && (
          <Button
            variant="contained"
            color="primary"
            startIcon={<CompareIcon />}
            onClick={handleCompare}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              bgcolor: '#00ccb4',
              color: '#0a192f',
              '&:hover': { bgcolor: '#00b39e' },
            }}
          >
            Compare Selected Audits
          </Button>
        )}
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: '12px', border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee', bgcolor: 'transparent', boxShadow: 'none' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }} width={60}>Select</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Target URL</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date & Time</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Performance</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Accessibility</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Pages</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {history.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  No scan history found. Trigger your first scan on the Scan Website page.
                </TableCell>
              </TableRow>
            ) : (
              history.map((scan) => (
                <TableRow key={scan._id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell>
                    <Checkbox
                      checked={selectedScans.includes(scan._id)}
                      onChange={() => handleSelectScan(scan._id)}
                      disabled={scan.status !== 'completed'}
                      color="primary"
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 500 }}>{scan.url}</TableCell>
                  <TableCell>{new Date(scan.createdAt).toLocaleString()}</TableCell>
                  <TableCell>
                    <Box
                      component="span"
                      sx={{
                        px: 1.5,
                        py: 0.5,
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        bgcolor:
                          scan.status === 'completed'
                            ? 'rgba(46, 125, 50, 0.15)'
                            : scan.status === 'running'
                            ? 'rgba(2, 136, 209, 0.15)'
                            : 'rgba(198, 40, 40, 0.15)',
                        color:
                          scan.status === 'completed'
                            ? '#2e7d32'
                            : scan.status === 'running'
                            ? '#0288d1'
                            : '#c62828',
                      }}
                    >
                      {scan.status}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{scan.stats?.performanceScore || 100}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{scan.stats?.accessibilityScore || 100}</TableCell>
                  <TableCell>{scan.stats?.totalScanned || 0}</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        if (scan.status === 'running') {
                          navigate(`/live/${scan._id}`);
                        } else {
                          navigate(`/report/${scan._id}`);
                        }
                      }}
                      sx={{
                        textTransform: 'none',
                        borderColor: '#00ccb4',
                        color: '#00ccb4',
                        fontWeight: 600,
                        '&:hover': { borderColor: '#00ccb4', bgcolor: 'rgba(0, 204, 180, 0.05)' },
                      }}
                    >
                      {scan.status === 'running' ? 'Live Progress' : 'View Report'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Audit Comparison Dialog */}
      <Dialog
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
            color: mode === 'dark' ? '#fff' : '#333',
            borderRadius: 3,
            border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #eee',
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>
          Quality Audit Comparison
        </DialogTitle>
        <DialogContent>
          {compareData && (
            <TableContainer component={Paper} sx={{ bgcolor: 'transparent', boxShadow: 'none' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Metric</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Scan 1 ({new Date(compareData.scan1.createdAt).toLocaleDateString()})</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Scan 2 ({new Date(compareData.scan2.createdAt).toLocaleDateString()})</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Variance Difference</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell><strong>Target URL</strong></TableCell>
                    <TableCell>{compareData.scan1.url}</TableCell>
                    <TableCell>{compareData.scan2.url}</TableCell>
                    <TableCell>-</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Performance Score</strong></TableCell>
                    <TableCell>{compareData.scan1.stats.performanceScore}/100</TableCell>
                    <TableCell>{compareData.scan2.stats.performanceScore}/100</TableCell>
                    <TableCell sx={{ color: compareData.scan2.stats.performanceScore >= compareData.scan1.stats.performanceScore ? '#2e7d32' : '#c62828', fontWeight: 700 }}>
                      {compareData.scan2.stats.performanceScore - compareData.scan1.stats.performanceScore > 0 ? '+' : ''}
                      {compareData.scan2.stats.performanceScore - compareData.scan1.stats.performanceScore}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Accessibility Score</strong></TableCell>
                    <TableCell>{compareData.scan1.stats.accessibilityScore}/100</TableCell>
                    <TableCell>{compareData.scan2.stats.accessibilityScore}/100</TableCell>
                    <TableCell sx={{ color: compareData.scan2.stats.accessibilityScore >= compareData.scan1.stats.accessibilityScore ? '#2e7d32' : '#c62828', fontWeight: 700 }}>
                      {compareData.scan2.stats.accessibilityScore - compareData.scan1.stats.accessibilityScore > 0 ? '+' : ''}
                      {compareData.scan2.stats.accessibilityScore - compareData.scan1.stats.accessibilityScore}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Pages Audited</strong></TableCell>
                    <TableCell>{compareData.scan1.stats.totalScanned}</TableCell>
                    <TableCell>{compareData.scan2.stats.totalScanned}</TableCell>
                    <TableCell>{compareData.scan2.stats.totalScanned - compareData.scan1.stats.totalScanned}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Broken Links Count</strong></TableCell>
                    <TableCell>{compareData.scan1.stats.brokenLinks}</TableCell>
                    <TableCell>{compareData.scan2.stats.brokenLinks}</TableCell>
                    <TableCell sx={{ color: compareData.scan2.stats.brokenLinks <= compareData.scan1.stats.brokenLinks ? '#2e7d32' : '#c62828', fontWeight: 700 }}>
                      {compareData.scan2.stats.brokenLinks - compareData.scan1.stats.brokenLinks}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>SEO Issues Count</strong></TableCell>
                    <TableCell>{compareData.scan1.stats.seoIssues}</TableCell>
                    <TableCell>{compareData.scan2.stats.seoIssues}</TableCell>
                    <TableCell sx={{ color: compareData.scan2.stats.seoIssues <= compareData.scan1.stats.seoIssues ? '#2e7d32' : '#c62828', fontWeight: 700 }}>
                      {compareData.scan2.stats.seoIssues - compareData.scan1.stats.seoIssues}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setCompareOpen(false)} variant="contained" sx={{ bgcolor: '#00ccb4', color: '#0a192f', fontWeight: 600, '&:hover': { bgcolor: '#00b39e' } }}>
            Close Comparison
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ScanHistory;
