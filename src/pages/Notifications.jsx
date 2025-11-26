import React, { useState, useEffect } from 'react';
import {
    Typography,
    Box,
    Paper,
    List,
    ListItem,
    ListItemText,
    Chip,
    CircularProgress,
    Alert,
    Divider
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { format } from 'date-fns';

const Notifications = () => {
    const { token, user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const response = await axios.get('/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(Array.isArray(response.data) ? response.data : []);
            setError('');
        } catch (err) {
            console.error('Failed to fetch notifications', err);
            // If API doesn't exist yet, use mock data
            const mockData = getMockNotifications();
            setNotifications(mockData);
            setError('');
        } finally {
            setLoading(false);
        }
    };

    // Mock notifications as fallback
    const getMockNotifications = () => {
        const roles = user?.roles || [];
        if (roles.includes('ADMIN')) {
            return [
                { id: 1, message: 'New venue "Grand Hall" created', createdAt: new Date().toISOString(), read: false, type: 'INFO' },
                { id: 2, message: 'User registration request: John Doe', createdAt: new Date(Date.now() - 3600000).toISOString(), read: false, type: 'ACTION_REQUIRED' },
                { id: 3, message: 'System maintenance scheduled', createdAt: new Date(Date.now() - 7200000).toISOString(), read: true, type: 'INFO' },
            ];
        } else if (roles.includes('MANAGER')) {
            return [
                { id: 1, message: 'Booking #123 approved', createdAt: new Date(Date.now() - 600000).toISOString(), read: false, type: 'SUCCESS' },
                { id: 2, message: 'New review for "Sunset Garden"', createdAt: new Date(Date.now() - 10800000).toISOString(), read: true, type: 'INFO' },
            ];
        } else {
            return [
                { id: 1, message: 'Your booking #456 is confirmed', createdAt: new Date(Date.now() - 86400000).toISOString(), read: false, type: 'SUCCESS' },
                { id: 2, message: 'Reminder: Event tomorrow', createdAt: new Date(Date.now() - 172800000).toISOString(), read: true, type: 'INFO' },
            ];
        }
    };

    const formatDateTime = (dateTimeString) => {
        try {
            return format(new Date(dateTimeString), 'MMM dd, yyyy HH:mm');
        } catch {
            return dateTimeString;
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'SUCCESS': return 'success';
            case 'ACTION_REQUIRED': return 'warning';
            case 'ERROR': return 'error';
            default: return 'info';
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%', m: 0, p: 0 }}>
            <Typography variant="h4" gutterBottom>
                Notifications
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Paper sx={{ p: 0 }}>
                {notifications.length === 0 ? (
                    <Box sx={{ p: 3, textAlign: 'center' }}>
                        <Typography variant="body1" color="text.secondary">
                            No notifications to display.
                        </Typography>
                    </Box>
                ) : (
                    <List sx={{ p: 0 }}>
                        {notifications.map((notification, index) => (
                            <React.Fragment key={notification.id}>
                                <ListItem
                                    sx={{
                                        bgcolor: notification.read ? 'transparent' : 'action.hover',
                                        '&:hover': { bgcolor: 'action.selected' },
                                        py: 2
                                    }}
                                >
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                <Typography
                                                    variant="body1"
                                                    fontWeight={notification.read ? 400 : 600}
                                                >
                                                    {notification.message}
                                                </Typography>
                                                {notification.type && (
                                                    <Chip
                                                        label={notification.type.replace('_', ' ')}
                                                        size="small"
                                                        color={getTypeColor(notification.type)}
                                                    />
                                                )}
                                            </Box>
                                        }
                                        secondary={
                                            <Typography variant="caption" color="text.secondary">
                                                {formatDateTime(notification.createdAt)}
                                            </Typography>
                                        }
                                    />
                                </ListItem>
                                {index < notifications.length - 1 && <Divider />}
                            </React.Fragment>
                        ))}
                    </List>
                )}
            </Paper>
        </Box>
    );
};

export default Notifications;
