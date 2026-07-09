import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  InputAdornment,
  IconButton,
  Link,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authService } from '../services/api';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Forgot password states
  const [openForgot, setOpenForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter all fields');
      return;
    }

    setLoading(true);
    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      toast.success('Logged in successfully!');
      navigate('/');
    } else {
      toast.error(res.message);
    }
  };

  const handleForgotPasswordSubmit = async () => {
    if (!forgotEmail) {
      toast.error('Please enter your email');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await authService.forgotPassword(forgotEmail);
      if (res.success) {
        if (res.devToken) {
          toast.info(`Dev Fallback: Password Reset Token is "${res.devToken}". You can copy this token to reset your password.`);
          console.log(`Developer Reset Token: ${res.devToken}`);
        } else {
          toast.success('Reset email sent successfully! Check your inbox.');
        }
        setOpenForgot(false);
      } else {
        toast.error(res.message || 'Something went wrong');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit reset request');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #0a192f 0%, #004d40 100%)',
        p: 2,
      }}
    >
      <Card
        sx={{
          maxWidth: 450,
          width: '100%',
          borderRadius: 4,
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          bgcolor: 'rgba(15, 34, 58, 0.85)',
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Logo Brand Header */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
            <Box
              sx={{
                bgcolor: '#00ccb4',
                color: '#0a192f',
                px: 2.5,
                py: 0.8,
                borderRadius: 2,
                fontWeight: 900,
                fontSize: '1.4rem',
                letterSpacing: '1px',
                fontFamily: "'Outfit', sans-serif",
                boxShadow: '0 4px 14px rgba(0, 204, 180, 0.4)',
              }}
            >
              QC PLATFORM
            </Box>
          </Box>

          <Typography
            variant="h5"
            align="center"
            sx={{
              color: '#ffffff',
              fontWeight: 700,
              fontFamily: "'Outfit', sans-serif",
              mb: 1,
            }}
          >
            Welcome Back
          </Typography>
          <Typography
            variant="body2"
            align="center"
            sx={{ color: '#8892b0', mb: 4 }}
          >
            Log in to manage your automated website audits
          </Typography>

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              variant="outlined"
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: '#00ccb4' }} />
                  </InputAdornment>
                ),
                style: { color: '#fff' },
              }}
              InputLabelProps={{
                style: { color: '#8892b0' },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.15)' },
                  '&:hover fieldset': { borderColor: '#00ccb4' },
                  '&.Mui-focused fieldset': { borderColor: '#00ccb4' },
                },
              }}
            />

            <TextField
              fullWidth
              variant="outlined"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: '#00ccb4' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      sx={{ color: '#8892b0' }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
                style: { color: '#fff' },
              }}
              InputLabelProps={{
                style: { color: '#8892b0' },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.15)' },
                  '&:hover fieldset': { borderColor: '#00ccb4' },
                  '&.Mui-focused fieldset': { borderColor: '#00ccb4' },
                },
                mb: 2,
              }}
            />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
              <Link
                component="button"
                type="button"
                variant="body2"
                onClick={() => setOpenForgot(true)}
                sx={{
                  color: '#00ccb4',
                  textDecoration: 'none',
                  fontWeight: 500,
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Forgot Password?
              </Link>
            </Box>

            <Button
              fullWidth
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{
                py: 1.5,
                bgcolor: '#00ccb4',
                color: '#0a192f',
                fontSize: '1rem',
                fontWeight: 700,
                textTransform: 'none',
                borderRadius: '8px',
                '&:hover': {
                  bgcolor: '#00b39e',
                },
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Log In'}
            </Button>
          </form>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#8892b0' }}>
              Don't have an account?{' '}
              <Link
                component={RouterLink}
                to="/register"
                sx={{
                  color: '#00ccb4',
                  textDecoration: 'none',
                  fontWeight: 600,
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Sign Up
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Forgot Password Dialog */}
      <Dialog
        open={openForgot}
        onClose={() => setOpenForgot(false)}
        PaperProps={{
          sx: {
            bgcolor: '#0f223a',
            color: '#fff',
            borderRadius: 3,
            border: '1px solid rgba(255, 255, 255, 0.1)',
            minWidth: 320,
          },
        }}
      >
        <DialogTitle sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700 }}>
          Recover Password
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#8892b0', mb: 3 }}>
            Enter your email and we'll dispatch a link or code to reset your account credentials.
          </Typography>
          <TextField
            fullWidth
            variant="outlined"
            label="Email Address"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            InputProps={{ style: { color: '#fff' } }}
            InputLabelProps={{ style: { color: '#8892b0' } }}
            sx={{
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.15)' },
                '&:hover fieldset': { borderColor: '#00ccb4' },
                '&.Mui-focused fieldset': { borderColor: '#00ccb4' },
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={() => setOpenForgot(false)}
            sx={{ color: '#8892b0', textTransform: 'none' }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleForgotPasswordSubmit}
            variant="contained"
            disabled={forgotLoading}
            sx={{
              bgcolor: '#00ccb4',
              color: '#0a192f',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: '#00b39e' },
            }}
          >
            {forgotLoading ? <CircularProgress size={20} color="inherit" /> : 'Send Reset Link'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Login;
