import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  IconButton,
  Grid,
  Paper,
  Tooltip,
} from '@mui/material';
import {
  ContentCopy as CopyIcon,
  Close as CloseIcon,
  Link as LinkIcon,
  ArrowForward as ArrowForwardIcon,
  Code as CodeIcon,
  InfoOutlined as InfoIcon,
  BugReportOutlined as BugIcon,
  CheckCircleOutline as CheckIcon,
  HelpOutline as HelpIcon,
} from '@mui/icons-material';
import { toast } from 'react-toastify';

const IssueDetailsModal = ({ open, onClose, issue }) => {
  if (!issue) return null;

  const assetBaseUrl = (process.env.REACT_APP_API_BASE || 'http://localhost:5006').replace(/\/api$/, '');
  const imageUrl = issue.screenshot ? `${assetBaseUrl}/${issue.screenshot}` : null;

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text || '');
    toast.success(`${label} copied to clipboard!`, { autoClose: 1500 });
  };

  const getSeverityColor = (sev) => {
    switch (sev?.toLowerCase()) {
      case 'critical':
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'default';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'broken-link':
        return <LinkIcon sx={{ mr: 1, verticalAlign: 'middle' }} />;
      case 'seo':
        return <InfoIcon sx={{ mr: 1, verticalAlign: 'middle' }} />;
      case 'accessibility':
        return <BugIcon sx={{ mr: 1, verticalAlign: 'middle' }} />;
      default:
        return <BugIcon sx={{ mr: 1, verticalAlign: 'middle' }} />;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
          overflow: 'hidden',
        },
      }}
    >
      {/* Premium Header */}
      <DialogTitle
        sx={{
          m: 0,
          p: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#121e30' : '#f4f6f8'),
          borderBottom: '1px solid',
          borderColor: (theme) => (theme.palette.mode === 'dark' ? '#1e2d4a' : '#e0e0e0'),
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif", display: 'flex', alignItems: 'center' }}>
              {getCategoryIcon(issue.type)}
              {issue.issueType?.toUpperCase().replace('-', ' ') || issue.type?.toUpperCase().replace('-', ' ')}
            </Typography>
            <Chip
              label={issue.severity?.toUpperCase()}
              color={getSeverityColor(issue.severity)}
              size="small"
              sx={{ fontWeight: 700, borderRadius: '6px' }}
            />
            {issue.statusCode && (
              <Chip
                label={`HTTP ${issue.statusCode}`}
                color={issue.statusCode >= 500 ? 'error' : issue.statusCode >= 400 ? 'warning' : 'success'}
                variant="outlined"
                size="small"
                sx={{ fontWeight: 700, borderRadius: '6px' }}
              />
            )}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', wordBreak: 'break-all' }}>
            <strong>Source URL:</strong> &nbsp;
            <a href={issue.pageUrl} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
              {issue.pageUrl}
            </a>
          </Typography>
        </Box>
        <IconButton onClick={onClose} aria-label="close" sx={{ color: 'text.secondary' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* Main Grid Content */}
      <DialogContent dividers sx={{ p: 4 }}>
        <Grid container spacing={4}>
          
          {/* Left Column: Details & Locators */}
          <Grid item xs={12} lg={imageUrl ? 7 : 12}>
            
            {/* Visual Navigation Flow */}
            {issue.sourcePage && issue.destinationPage && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
                  Discovery Navigation Path
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2.5,
                    borderRadius: '12px',
                    bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0b1329' : '#fafafa'),
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 2,
                  }}
                >
                  <Box sx={{ minWidth: '150px', flex: 1 }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      SOURCE PAGE
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-all' }}>
                      {issue.sourcePage}
                    </Typography>
                  </Box>
                  <ArrowForwardIcon color="action" />
                  <Box sx={{ minWidth: '150px', flex: 1 }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      DESTINATION PAGE
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main', wordBreak: 'break-all' }}>
                      {issue.destinationPage}
                    </Typography>
                  </Box>
                </Paper>
              </Box>
            )}

            {/* Clicked Element Information */}
            {(issue.clickedElement || issue.elementType) && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
                  Target Element Information
                </Typography>
                <Grid container spacing={2}>
                  {issue.clickedElement && (
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: '8px' }}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          CLICKED ELEMENT NAME
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {issue.clickedElement}
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                  {issue.elementType && (
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: '8px' }}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          ELEMENT TAG TYPE
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {issue.elementType}
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                  {issue.elementText && (
                    <Grid item xs={12}>
                      <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: '8px' }}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          ELEMENT TEXT / DETAIL
                        </Typography>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          "{issue.elementText}"
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}

            {/* HTML Snippet Section */}
            {issue.html && (
              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', display: 'flex', alignItems: 'center' }}>
                    <CodeIcon sx={{ mr: 1, fontSize: 18 }} /> HTML Code Snippet
                  </Typography>
                  <Tooltip title="Copy HTML Snippet">
                    <IconButton size="small" onClick={() => copyToClipboard(issue.html, 'HTML Snippet')}>
                      <CopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: '8px',
                    bgcolor: '#0a101d',
                    color: '#e2e8f0',
                    fontFamily: 'monospace',
                    fontSize: '0.85rem',
                    maxHeight: '180px',
                    overflowY: 'auto',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    border: '1px solid #1e293b',
                  }}
                >
                  {issue.html}
                </Paper>
              </Box>
            )}

            {/* Locators Section */}
            {(issue.selector || issue.xpath) && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
                  Developer Locators (CSS & XPath)
                </Typography>
                <Grid container spacing={2}>
                  {issue.selector && (
                    <Grid item xs={12}>
                      <Box
                        sx={{
                          p: 1.5,
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: '8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0f172a' : '#f8fafc'),
                        }}
                      >
                        <Box sx={{ overflow: 'hidden', mr: 2 }}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            CSS SELECTOR
                          </Typography>
                          <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600, wordBreak: 'break-all' }}>
                            {issue.selector}
                          </Typography>
                        </Box>
                        <Tooltip title="Copy CSS Selector">
                          <IconButton size="small" onClick={() => copyToClipboard(issue.selector, 'CSS Selector')}>
                            <CopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Grid>
                  )}
                  {issue.xpath && (
                    <Grid item xs={12}>
                      <Box
                        sx={{
                          p: 1.5,
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: '8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0f172a' : '#f8fafc'),
                        }}
                      >
                        <Box sx={{ overflow: 'hidden', mr: 2 }}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            XPATH EXPRESSION
                          </Typography>
                          <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600, wordBreak: 'break-all' }}>
                            {issue.xpath}
                          </Typography>
                        </Box>
                        <Tooltip title="Copy XPath">
                          <IconButton size="small" onClick={() => copyToClipboard(issue.xpath, 'XPath')}>
                            <CopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}

            {/* QA Recommendation & Guidance */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
                Inspector Remediation Advice
              </Typography>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: '12px',
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.5)' : '#f0fdf4'),
                  border: '1px solid',
                  borderColor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.8)' : '#dcfce7'),
                  display: 'flex',
                  gap: 2,
                }}
              >
                <CheckIcon color="success" sx={{ mt: 0.5 }} />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'success.main', mb: 0.5 }}>
                    Recommendation
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {issue.recommendation || 'Verify source attributes and update page components.'}
                  </Typography>
                </Box>
              </Paper>
            </Box>

            {/* AI Generated Suggestion */}
            {issue.aiSuggestion && (
              <Box sx={{ mt: 3 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: '12px',
                    bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.4)' : '#eff6ff'),
                    border: '1px solid',
                    borderColor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.8)' : '#dbeafe'),
                    display: 'flex',
                    gap: 2,
                  }}
                >
                  <HelpIcon color="primary" sx={{ mt: 0.5 }} />
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        AI Generated Code Fix
                      </Typography>
                      <Tooltip title="Copy AI Suggestion">
                        <IconButton size="small" onClick={() => copyToClipboard(issue.aiSuggestion, 'AI Suggestion')}>
                          <CopyIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', color: 'text.secondary', whiteSpace: 'pre-wrap' }}>
                      {issue.aiSuggestion}
                    </Typography>
                  </Box>
                </Paper>
              </Box>
            )}

          </Grid>

          {/* Right Column: Screenshot Visual Inspector */}
          {imageUrl && (
            <Grid item xs={12} lg={5}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
                Visual Inspector (Element Highlighted)
              </Typography>
              <Paper
                variant="outlined"
                sx={{
                  p: 1.5,
                  borderRadius: '16px',
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0f172a' : '#fafafa'),
                  textAlign: 'center',
                  overflow: 'hidden',
                  position: 'sticky',
                  top: 24,
                }}
              >
                <img
                  src={imageUrl}
                  alt="Highlighted Quality Defect Screenshot"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '480px',
                    borderRadius: '8px',
                    border: '1px solid rgba(0,0,0,0.08)',
                    display: 'block',
                    margin: '0 auto',
                    objectFit: 'contain',
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  The red/orange outline indicates the affected DOM element on the source viewport page.
                </Typography>
              </Paper>
            </Grid>
          )}

        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button onClick={onClose} variant="contained" color="primary" sx={{ px: 4, borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}>
          Close Inspector
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default IssueDetailsModal;
