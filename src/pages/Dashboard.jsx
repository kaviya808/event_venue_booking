import React from 'react';
import {
    Grid,
    Card,
    CardContent,
    Typography,
    Box,
    Paper,
    Button,
} from '@mui/material';
import {
    Event as EventIcon,
    Place as PlaceIcon,
    People as PeopleIcon,
    TrendingUp,
    Add,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const { user, hasRole } = useAuth();
    const navigate = useNavigate();

    const stats = [
        { title: 'Total Venues', value: '9', icon: <PlaceIcon />, color: '#1976d2', visible: true },
        { title: 'Active Bookings', value: '5', icon: <EventIcon />, color: '#2e7d32', visible: true },
        { title: 'Pending Approvals', value: '3', icon: <TrendingUp />, color: '#ed6c02', visible: hasRole('ADMIN') || hasRole('MANAGER') },
        { title: 'Total Users', value: '8', icon: <PeopleIcon />, color: '#dc004e', visible: hasRole('ADMIN') },
    ];

    return (
        <Box sx={{ width: '100%', m: 0, p: 0 }}>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <Typography variant="h4" gutterBottom fontWeight={700}>
                        Welcome back, {user?.firstName}!
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Here's what's happening with your venue bookings today.
                    </Typography>
                </div>
                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => navigate('/bookings/new')}
                    sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        '&:hover': {
                            background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                        },
                    }}
                >
                    New Booking
                </Button>
            </Box>

            {/* Statistics Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {stats.filter(stat => stat.visible).map((stat, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index}>
                        <Card
                            sx={{
                                height: '100%',
                                background: `linear-gradient(135deg, ${stat.color}15 0%, ${stat.color}05 100%)`,
                                border: `1px solid ${stat.color}30`,
                                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                                '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: 4,
                                },
                            }}
                        >
                            <CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            {stat.title}
                                        </Typography>
                                        <Typography variant="h3" fontWeight={700} sx={{ color: stat.color }}>
                                            {stat.value}
                                        </Typography>
                                    </div>
                                    <Box
                                        sx={{
                                            bgcolor: stat.color,
                                            color: 'white',
                                            p: 1.5,
                                            borderRadius: 2,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        {stat.icon}
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Recent Activity */}
            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 3, height: '400px' }}>
                        <Typography variant="h6" gutterBottom fontWeight={600}>
                            Recent Bookings
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80%' }}>
                            <Typography color="text.secondary">
                                Connect to backend to display recent bookings
                            </Typography>
                        </Box>
                    </Paper>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, height: '400px' }}>
                        <Typography variant="h6" gutterBottom fontWeight={600}>
                            Quick Actions
                        </Typography>
                        <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Button
                                variant="outlined"
                                fullWidth
                                startIcon={<EventIcon />}
                                onClick={() => navigate('/bookings/new')}
                            >
                                Create Booking
                            </Button>
                            <Button
                                variant="outlined"
                                fullWidth
                                startIcon={<PlaceIcon />}
                                onClick={() => navigate('/venues')}
                            >
                                Browse Venues
                            </Button>
                            {(hasRole('ADMIN') || hasRole('MANAGER')) && (
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    startIcon={<TrendingUp />}
                                    onClick={() => navigate('/bookings?status=PENDING')}
                                >
                                    Review Approvals
                                </Button>
                            )}
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard;
