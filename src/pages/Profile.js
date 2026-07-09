import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  Person as ProfileIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { toast } from 'react-toastify';

const Profile = ({ mode }) => {
  const { user, updateProfile } = useAuth();

  // Profile fields state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileLoading, setProfileLoading] = useState(false);

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passLoading, setPassLoading] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name || !email) {
      toast.error('Name and Email fields are required');
      return;
    }

    setProfileLoading(true);
    const res = await updateProfile(name, email);
    setProfileLoading(false);

    if (res.success) {
      toast.success('Profile details updated successfully');
    } else {
      toast.error(res.message || 'Failed to update profile details');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('All password fields are required');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Confirm password does not match new password');
      return;
    }

    setPassLoading(true);
    try {
      const res = await authService.changePassword(currentPassword, newPassword);
      if (res.success) {
        toast.success('Password updated successfully');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast.error(res.message || 'Failed to change password');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Incorrect current password or change failure');
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>
          User Profile
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your account profile details and security settings
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Profile Card */}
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
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <ProfileIcon sx={{ color: '#00ccb4', fontSize: 28 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: "'Outfit', sans-serif" }}>
                  Profile Specifications
                </Typography>
              </Box>

              <form onSubmit={handleUpdateProfile}>
                <TextField
                  fullWidth
                  variant="outlined"
                  label="Display Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  variant="outlined"
                  label="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  sx={{ mb: 3 }}
                />
                <Button
                  variant="contained"
                  type="submit"
                  disabled={profileLoading}
                  sx={{
                    bgcolor: '#00ccb4',
                    color: '#0a192f',
                    fontWeight: 700,
                    textTransform: 'none',
                    '&:hover': { bgcolor: '#00b39e' },
                  }}
                >
                  {profileLoading ? <CircularProgress size={20} color="inherit" /> : 'Save Profile Details'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </Grid>

        {/* Change Password Card */}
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
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <LockIcon sx={{ color: '#00ccb4', fontSize: 28 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: "'Outfit', sans-serif" }}>
                  Update Security Password
                </Typography>
              </Box>

              <form onSubmit={handleChangePassword}>
                <TextField
                  fullWidth
                  variant="outlined"
                  type="password"
                  label="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  variant="outlined"
                  type="password"
                  label="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  variant="outlined"
                  type="password"
                  label="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  sx={{ mb: 3 }}
                />
                <Button
                  variant="contained"
                  type="submit"
                  disabled={passLoading}
                  sx={{
                    bgcolor: '#00ccb4',
                    color: '#0a192f',
                    fontWeight: 700,
                    textTransform: 'none',
                    '&:hover': { bgcolor: '#00b39e' },
                  }}
                >
                  {passLoading ? <CircularProgress size={20} color="inherit" /> : 'Change Password'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;
