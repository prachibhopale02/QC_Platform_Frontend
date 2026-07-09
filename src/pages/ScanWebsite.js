import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  RadioGroup,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
} from '@mui/material';
import {
  Search as ScanIcon,
  UploadFile as CSVIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { scanService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const ScanWebsite = ({ mode }) => {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [scanType, setScanType] = useState('single');
  const [scheduleType, setScheduleType] = useState('now');
  const [customCron, setCustomCron] = useState('');
  const [csvFile, setCsvFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setCsvFile(e.target.files[0]);
    }
  };

  const handleScanSubmit = async (e) => {
    e.preventDefault();

    if (scanType !== 'csv' && !url) {
      toast.error('Please enter a website URL');
      return;
    }

    if (scanType === 'csv' && !csvFile) {
      toast.error('Please upload a CSV file with URL lists');
      return;
    }

    setLoading(true);

    try {
      // Build form arguments
      let formData;
      if (scanType === 'csv') {
        formData = new FormData();
        formData.append('file', csvFile);
        formData.append('scanType', 'csv');
      } else {
        formData = {
          url,
          scanType,
        };
      }

      // Configure cron schedules
      let scheduleExpr = null;
      if (scheduleType === 'hourly') scheduleExpr = '0 * * * *';
      if (scheduleType === 'daily') scheduleExpr = '0 0 * * *';
      if (scheduleType === 'weekly') scheduleExpr = '0 0 * * 0';
      if (scheduleType === 'monthly') scheduleExpr = '0 0 1 * *';
      if (scheduleType === 'custom') scheduleExpr = customCron;

      if (scheduleExpr) {
        if (scanType === 'csv') {
          formData.append('schedule', scheduleExpr);
        } else {
          formData.schedule = scheduleExpr;
        }
      }

      const res = await scanService.createScan(formData);

      if (res.success) {
        if (scheduleExpr) {
          toast.success('Website scan has been scheduled successfully!');
          navigate('/history');
        } else {
          toast.success('Website audit scan started!');
          navigate(`/live/${res.scan._id}`);
        }
      } else {
        toast.error(res.message || 'Failed to start scan');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error executing scan request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>
          Scan Website
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Initiate a new quality control scan or configure cron schedules
        </Typography>
      </Box>

      <Card
        sx={{
          borderRadius: '12px',
          border: mode === 'dark' ? '1px solid #1e2d4a' : '1px solid #eee',
          bgcolor: mode === 'dark' ? '#0f223a' : '#fff',
          boxShadow: 'none',
          maxWidth: 800,
          mx: 'auto',
          p: 3,
        }}
      >
        <CardContent>
          <form onSubmit={handleScanSubmit}>
            <Grid container spacing={4}>
              {/* Scan Type Radio Select */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1, fontFamily: "'Outfit', sans-serif" }}>
                  Select Audit Scope Type
                </Typography>
                <RadioGroup
                  row
                  value={scanType}
                  onChange={(e) => setScanType(e.target.value)}
                >
                  <FormControlLabel value="single" control={<Radio color="primary" />} label="Scan Single URL / Domain" />
                  <FormControlLabel value="sitemap" control={<Radio color="primary" />} label="Scan XML Sitemap URL" />
                  <FormControlLabel value="csv" control={<Radio color="primary" />} label="Upload CSV Domain List" />
                </RadioGroup>
              </Grid>

              {/* Target URLs / File Select fields */}
              <Grid item xs={12}>
                {scanType === 'csv' ? (
                  <Box
                    sx={{
                      border: '2px dashed #00ccb4',
                      borderRadius: '8px',
                      p: 4,
                      textAlign: 'center',
                      cursor: 'pointer',
                      bgcolor: mode === 'dark' ? 'rgba(0, 204, 180, 0.02)' : 'rgba(0, 204, 180, 0.01)',
                      '&:hover': {
                        bgcolor: mode === 'dark' ? 'rgba(0, 204, 180, 0.05)' : 'rgba(0, 204, 180, 0.03)',
                      },
                    }}
                    component="label"
                  >
                    <input
                      type="file"
                      accept=".csv"
                      hidden
                      onChange={handleFileChange}
                    />
                    <CSVIcon sx={{ fontSize: 48, color: '#00ccb4', mb: 1.5 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: "'Outfit', sans-serif" }}>
                      {csvFile ? csvFile.name : 'Select CSV file to upload'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      File format: single column list of domains (with http/https schema)
                    </Typography>
                  </Box>
                ) : (
                  <TextField
                    fullWidth
                    variant="outlined"
                    label={scanType === 'sitemap' ? 'XML Sitemap URL' : 'Website Domain URL'}
                    placeholder={scanType === 'sitemap' ? 'https://example.com/sitemap.xml' : 'https://example.com'}
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    InputProps={{
                      startAdornment: <ScanIcon sx={{ color: '#00ccb4', mr: 1 }} />,
                    }}
                  />
                )}
              </Grid>

              {/* Schedules Options */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5, fontFamily: "'Outfit', sans-serif" }}>
                  Execution Schedule
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel id="schedule-label">Frequency</InputLabel>
                      <Select
                        labelId="schedule-label"
                        value={scheduleType}
                        label="Frequency"
                        onChange={(e) => setScheduleType(e.target.value)}
                      >
                        <MenuItem value="now">Immediate Scan (Now)</MenuItem>
                        <MenuItem value="hourly">Hourly Automated Scan</MenuItem>
                        <MenuItem value="daily">Daily Automated Scan</MenuItem>
                        <MenuItem value="weekly">Weekly Automated Scan</MenuItem>
                        <MenuItem value="monthly">Monthly Automated Scan</MenuItem>
                        <MenuItem value="custom">Custom Cron Expression</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  {scheduleType === 'custom' && (
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        variant="outlined"
                        label="Cron Expression"
                        placeholder="e.g. */15 * * * *"
                        value={customCron}
                        onChange={(e) => setCustomCron(e.target.value)}
                        InputProps={{
                          startAdornment: <ScheduleIcon sx={{ color: '#00ccb4', mr: 1 }} />,
                        }}
                        helperText="Standard 5-field cron syntax (min, hr, dom, mon, dow)"
                      />
                    </Grid>
                  )}
                </Grid>
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Button
                  size="large"
                  variant="contained"
                  type="submit"
                  disabled={loading}
                  sx={{
                    px: 6,
                    py: 1.5,
                    bgcolor: '#00ccb4',
                    color: '#0a192f',
                    fontWeight: 700,
                    textTransform: 'none',
                    borderRadius: '8px',
                    '&:hover': {
                      bgcolor: '#00b39e',
                    },
                  }}
                >
                  {loading
                    ? 'Starting Crawler Engine...'
                    : scheduleType === 'now'
                    ? 'Start Audit Scan'
                    : 'Schedule Scan Task'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ScanWebsite;
