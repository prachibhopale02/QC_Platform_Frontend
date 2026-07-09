import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Grid,
  CircularProgress,
  Divider,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
} from '@mui/material';
import {
  PictureAsPdf as PDFIcon,
  TableChart as ExcelIcon,
  TextSnippet as CSVIcon,
  BugReport,
  PlaylistPlay,
  Speed,
  Warning,
} from '@mui/icons-material';
import { reportService, API_BASE_URL } from '../services/api';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import IssueCard from '../components/IssueCard';
import IssueDetailsModal from '../components/IssueDetailsModal';

const ReportDetails = ({ mode }) => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [issueModalOpen, setIssueModalOpen] = useState(false);

  // Filters state
  const [severityFilter, setSeverityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const fetchReport = async () => {
    try {
      const res = await reportService.getReportData(id);
      if (res.success) {
        setData(res);
      } else {
        toast.error(res.message || 'Failed to fetch report data');
      }
    } catch (err) {
      toast.error('Network error loading report details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  const { scan, pages, issues } = data || {};
  const stats = scan?.stats || {};

  // Filtering issues
  const filteredIssues = issues?.filter(issue => {
    const severityMatch = severityFilter === 'all' || issue.severity === severityFilter;
    const typeMatch = typeFilter === 'all' || issue.type === typeFilter;
    return severityMatch && typeMatch;
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Helper to format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Box>
      {/* Header with exports */}
      <Box sx={{ mb: 4, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>
            QC Audit Report
          </Typography>
          <Typography variant="body1" color="text.secondary" noWrap>
            Target Website: {scan?.url}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<PDFIcon />}
            href={reportService.downloadPDFUrl(id)}
            target="_blank"
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Download PDF
          </Button>
          <Button
            variant="outlined"
            color="success"
            startIcon={<ExcelIcon />}
            href={reportService.downloadExcelUrl(id)}
            target="_blank"
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Export Excel
          </Button>
          <Button
            variant="outlined"
            startIcon={<CSVIcon />}
            href={reportService.downloadCSVUrl(id)}
            target="_blank"
            sx={{ textTransform: 'none', fontWeight: 600, color: mode === 'dark' ? '#fff' : '#333', borderColor: mode === 'dark' ? '#fff' : '#333' }}
          >
            Download CSV
          </Button>
        </Box>
      </Box>

      {/* Overview Block */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: '12px',
              border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
              bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
              boxShadow: 'none',
              height: '100%',
              p: 1.5,
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, fontFamily: "'Outfit', sans-serif" }}>
                Scan Telemetry Overview
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Audit Timestamp:</strong> {formatDate(scan?.createdAt)}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Crawl Scope Type:</strong> {scan?.scanType.toUpperCase()}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Status:</strong>{' '}
                <Box
                  component="span"
                  sx={{
                    px: 1,
                    py: 0.2,
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    bgcolor: 'rgba(46, 125, 50, 0.15)',
                    color: '#2e7d32',
                  }}
                >
                  {scan?.status}
                </Box>
              </Typography>
              <Typography variant="body2">
                <strong>Average Latency:</strong> {stats.averageResponseTime}ms
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card
            sx={{
              borderRadius: '12px',
              border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
              bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
              boxShadow: 'none',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              p: 3,
            }}
          >
            <Speed sx={{ fontSize: 48, color: '#fbc02d', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>
              {stats.performanceScore}/100
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Average Performance Score
            </Typography>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card
            sx={{
              borderRadius: '12px',
              border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
              bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
              boxShadow: 'none',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              p: 3,
            }}
          >
            <BugReport sx={{ fontSize: 48, color: '#7b1fa2', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>
              {stats.accessibilityScore}/100
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Average Accessibility Score
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs Menu */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} textColor="primary" indicatorColor="primary">
          <Tab label={`Identified Issues (${issues?.length || 0})`} sx={{ fontWeight: 600, textTransform: 'none' }} />
          <Tab label={`Crawled Pages (${pages?.length || 0})`} sx={{ fontWeight: 600, textTransform: 'none' }} />
        </Tabs>
      </Box>

      {/* Tab Panel 1: Issues list with filters */}
      {activeTab === 0 && (
        <Box>
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            {/* Severity Filter */}
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel id="severity-select-label">Severity</InputLabel>
              <Select
                labelId="severity-select-label"
                value={severityFilter}
                label="Severity"
                onChange={(e) => setSeverityFilter(e.target.value)}
              >
                <MenuItem value="all">All Severities</MenuItem>
                <MenuItem value="critical">Critical</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="low">Low</MenuItem>
              </Select>
            </FormControl>

            {/* Type/Category Filter */}
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel id="type-select-label">Category</InputLabel>
              <Select
                labelId="type-select-label"
                value={typeFilter}
                label="Category"
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="all">All Categories</MenuItem>
                <MenuItem value="broken-link">Broken Link</MenuItem>
                <MenuItem value="redirect">Redirect Chain</MenuItem>
                <MenuItem value="image">Image Issues</MenuItem>
                <MenuItem value="seo">SEO Issues</MenuItem>
                <MenuItem value="spell-check">Spelling</MenuItem>
                <MenuItem value="accessibility">Accessibility</MenuItem>
                <MenuItem value="performance">Performance</MenuItem>
                <MenuItem value="console">Console Errors</MenuItem>
                <MenuItem value="security">Security Checks</MenuItem>
                <MenuItem value="form">Forms Validation</MenuItem>
                <MenuItem value="visual">Visual Overflow</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <Grid container spacing={3}>
            {filteredIssues?.length === 0 ? (
              <Grid item xs={12}>
                <Typography variant="body1" color="text.secondary" align="center">
                  No issues match the selected filter parameters.
                </Typography>
              </Grid>
            ) : (
              filteredIssues?.map((issue) => (
                <Grid item xs={12} key={issue._id}>
                  <IssueCard
                    issue={issue}
                    onClick={(iss) => {
                      setSelectedIssue(iss);
                      setIssueModalOpen(true);
                    }}
                  />
                </Grid>
              ))
            )}
          </Grid>
        </Box>
      )}

      {/* Tab Panel 2: Pages list */}
      {activeTab === 1 && (
        <TableContainer component={Paper} sx={{ borderRadius: '12px', border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee', bgcolor: 'transparent', boxShadow: 'none' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>URL</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Response Time</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>SSL Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Console Errors</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pages?.map((p) => (
                <TableRow key={p._id}>
                  <TableCell sx={{ fontWeight: 500 }}>{p.url}</TableCell>
                  <TableCell>
                    <Box
                      component="span"
                      sx={{
                        px: 1,
                        py: 0.2,
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        bgcolor: p.statusCode === 200 ? 'rgba(46, 125, 50, 0.15)' : 'rgba(198, 40, 40, 0.15)',
                        color: p.statusCode === 200 ? '#2e7d32' : '#c62828',
                      }}
                    >
                      {p.statusCode}
                    </Box>
                  </TableCell>
                  <TableCell>{p.responseTime}ms</TableCell>
                  <TableCell>
                    <Box
                      component="span"
                      sx={{
                        px: 1,
                        py: 0.2,
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        bgcolor: p.sslValid ? 'rgba(46, 125, 50, 0.15)' : 'rgba(198, 40, 40, 0.15)',
                        color: p.sslValid ? '#2e7d32' : '#c62828',
                      }}
                    >
                      {p.sslValid ? 'VALID' : 'INVALID'}
                    </Box>
                  </TableCell>
                  <TableCell>{p.consoleErrors?.length || 0} errors</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <IssueDetailsModal open={issueModalOpen} onClose={() => setIssueModalOpen(false)} issue={selectedIssue} />
    </Box>
  );
};

export default ReportDetails;
export { API_BASE_URL };
