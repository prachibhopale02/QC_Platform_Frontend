import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
} from '@mui/material';
import {
  Language,
  CheckCircle,
  ErrorOutline,
  LinkOff,
  Speed,
  AccessibilityNew,
  HourglassEmpty,
  ChevronRight,
} from '@mui/icons-material';
import { dashboardService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Line, Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = ({ mode }) => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await dashboardService.getDashboardData();
        if (res.success) {
          setData(res);
        } else {
          toast.error(res.message || 'Failed to fetch dashboard metrics');
        }
      } catch (err) {
        toast.error('Network error loading dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  const { summary, recentScans, charts } = data || {};

  // Chart configs
  const lineChartData = {
    labels: charts?.scansOverTime?.map(x => x.label) || [],
    datasets: [
      {
        label: 'Performance Score',
        data: charts?.scansOverTime?.map(x => x.performance) || [],
        borderColor: '#00ccb4',
        backgroundColor: 'rgba(0, 204, 180, 0.1)',
        tension: 0.3,
        fill: true,
      },
      {
        label: 'Accessibility Score',
        data: charts?.scansOverTime?.map(x => x.accessibility) || [],
        borderColor: '#00796b',
        backgroundColor: 'rgba(0, 121, 107, 0.1)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const barChartData = {
    labels: ['Pages Audited'],
    datasets: [
      {
        label: 'Passed Pages',
        data: [summary?.passedPages || 0],
        backgroundColor: '#2e7d32',
      },
      {
        label: 'Failed Pages',
        data: [summary?.failedPages || 0],
        backgroundColor: '#c62828',
      },
    ],
  };

  const pieChartData = {
    labels: charts?.issuesByCategory?.map(x => x.name) || [],
    datasets: [
      {
        data: charts?.issuesByCategory?.map(x => x.value) || [],
        backgroundColor: ['#c62828', '#e65100', '#0288d1', '#00796b', '#7b1fa2'],
        borderWidth: 1,
      },
    ],
  };

  const kpis = [
    { label: 'Total Scans', val: summary?.totalScans || 0, icon: <Language sx={{ fontSize: 32, color: '#00ccb4' }} /> },
    { label: 'Websites Scanned', val: summary?.totalWebsitesScanned || 0, icon: <Language sx={{ fontSize: 32, color: '#0288d1' }} /> },
    { label: 'Passed Pages', val: summary?.passedPages || 0, icon: <CheckCircle sx={{ fontSize: 32, color: '#2e7d32' }} /> },
    { label: 'Failed Pages', val: summary?.failedPages || 0, icon: <ErrorOutline sx={{ fontSize: 32, color: '#c62828' }} /> },
    { label: 'Broken Links', val: summary?.brokenLinks || 0, icon: <LinkOff sx={{ fontSize: 32, color: '#e65100' }} /> },
    { label: 'Avg Response Time', val: `${summary?.averageResponseTime || 0}ms`, icon: <HourglassEmpty sx={{ fontSize: 32, color: '#00796b' }} /> },
    { label: 'Accessibility Score', val: `${summary?.accessibilityScore || 100}/100`, icon: <AccessibilityNew sx={{ fontSize: 32, color: '#7b1fa2' }} /> },
    { label: 'Performance Score', val: `${summary?.performanceScore || 100}/100`, icon: <Speed sx={{ fontSize: 32, color: '#fbc02d' }} /> },
  ];

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>
          Platform Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          At-a-glance telemetry stats of your website audits
        </Typography>
      </Box>

      {/* KPI Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {kpis.map((kpi, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <Card
              sx={{
                borderRadius: '12px',
                border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
                bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
                boxShadow: 'none',
              }}
            >
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    {kpi.label}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700, mt: 0.5, fontFamily: "'Outfit', sans-serif" }}>
                    {kpi.val}
                  </Typography>
                </Box>
                {kpi.icon}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Chart Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: '12px',
              border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
              bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
              boxShadow: 'none',
              p: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, fontFamily: "'Outfit', sans-serif" }}>
              Scores Over Time
            </Typography>
            <Box sx={{ height: 260 }}>
              <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: false }} />
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card
            sx={{
              borderRadius: '12px',
              border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
              bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
              boxShadow: 'none',
              p: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, fontFamily: "'Outfit', sans-serif" }}>
              Audit Pages Status
            </Typography>
            <Box sx={{ height: 260 }}>
              <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false }} />
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card
            sx={{
              borderRadius: '12px',
              border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
              bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
              boxShadow: 'none',
              p: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, fontFamily: "'Outfit', sans-serif" }}>
              QC Issues By Type
            </Typography>
            <Box sx={{ height: 260 }}>
              <Pie data={pieChartData} options={{ responsive: true, maintainAspectRatio: false }} />
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Scans Table */}
      <Card
        sx={{
          borderRadius: '12px',
          border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
          bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
          boxShadow: 'none',
        }}
      >
        <Box sx={{ px: 3, py: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: "'Outfit', sans-serif" }}>
            Recent Audit Scans
          </Typography>
          <Button
            size="small"
            onClick={() => navigate('/history')}
            endIcon={<ChevronRight />}
            sx={{ textTransform: 'none', color: '#00ccb4', fontWeight: 600 }}
          >
            View History
          </Button>
        </Box>
        <TableContainer component={Paper} sx={{ bgcolor: 'transparent', boxShadow: 'none' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ borderTop: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee' }}>
                <TableCell sx={{ fontWeight: 600 }}>Target URL</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Date & Time</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Pages</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {recentScans?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No scans found. Start by entering a website URL on the Scan Website page.
                  </TableCell>
                </TableRow>
              ) : (
                recentScans?.map((scan) => (
                  <TableRow key={scan._id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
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
                    <TableCell>{scan.stats?.totalScanned || 0}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/report/${scan._id}`)}
                        sx={{
                          textTransform: 'none',
                          borderColor: '#00ccb4',
                          color: '#00ccb4',
                          fontWeight: 600,
                          '&:hover': {
                            borderColor: '#00ccb4',
                            bgcolor: 'rgba(0, 204, 180, 0.05)',
                          },
                        }}
                      >
                        View Report
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default Dashboard;
