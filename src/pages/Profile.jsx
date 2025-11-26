import React from 'react';
import { Typography, Box, Paper } from '@mui/material';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
    const { user } = useAuth();

    return (
        <Box sx={{ width: '100%', m: 0, p: 0 }}>
            <Typography variant="h4" gutterBottom>
                User Profile
            </Typography>
            <Paper sx={{ p: 3 }}>
                <Typography variant="h6">Profile Details</Typography>
                <Typography variant="body1">Email: {user?.email}</Typography>
                <Typography variant="body1">Username: {user?.username}</Typography>
                <Typography variant="body1">Role: {user?.roles?.join(', ')}</Typography>
            </Paper>
        </Box>
    );
};

export default Profile;
