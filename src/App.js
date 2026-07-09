import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import Sidebar, { drawerWidth } from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ScanWebsite from './pages/ScanWebsite';
import LiveScanProgress from './pages/LiveScanProgress';
import ReportDetails from './pages/ReportDetails';
import ScanHistory from './pages/ScanHistory';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

const App = () => {
  const [mode, setMode] = useState(localStorage.getItem('theme') || 'dark');
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleTheme = () => {
    const nextMode = mode === 'dark' ? 'light' : 'dark';
    setMode(nextMode);
    localStorage.setItem('theme', nextMode);
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Custom premium Material UI theme configurations
  const theme = createTheme({
    palette: {
      mode,
      primary: {
        main: '#00ccb4',
      },
      secondary: {
        main: '#0288d1',
      },
      background: {
        default: mode === 'dark' ? '#0a192f' : '#f8f9fa',
        paper: mode === 'dark' ? '#0f223a' : '#ffffff',
      },
      text: {
        primary: mode === 'dark' ? '#ffffff' : '#1e293b',
        secondary: mode === 'dark' ? '#8892b0' : '#64748b',
      },
    },
    typography: {
      fontFamily: "'Outfit', 'Inter', sans-serif",
      button: {
        textTransform: 'none',
      },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderColor: mode === 'dark' ? '#1e2d4a' : '#f1f5f9',
          },
        },
      },
    },
  });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected dashboard routes wrapped in App Layout */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Box sx={{ display: 'flex', minHeight: '100vh' }}>
                    <Header onDrawerToggle={handleDrawerToggle} toggleTheme={toggleTheme} mode={mode} />
                    <Sidebar mobileOpen={mobileOpen} onDrawerToggle={handleDrawerToggle} mode={mode} />
                    <Box
                      component="main"
                      sx={{
                        flexGrow: 1,
                        p: { xs: 2.5, sm: 4 },
                        width: { sm: `calc(100% - ${drawerWidth}px)` },
                        bgcolor: 'background.default',
                      }}
                    >
                      <Toolbar />
                      <Routes>
                        <Route path="/" element={<Dashboard mode={mode} />} />
                        <Route path="/scan" element={<ScanWebsite mode={mode} />} />
                        <Route path="/live/:id" element={<LiveScanProgress mode={mode} />} />
                        <Route path="/report/:id" element={<ReportDetails mode={mode} />} />
                        <Route path="/history" element={<ScanHistory mode={mode} />} />
                        <Route path="/profile" element={<Profile mode={mode} />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Box>
                  </Box>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
        <ToastContainer
          position="bottom-right"
          autoClose={4000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme={mode}
        />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
