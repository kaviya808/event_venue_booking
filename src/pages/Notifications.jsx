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
    Divider,
    IconButton,
    Button
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { format } from 'date-fns';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const Notifications = () => {
    const { token } = useAuth();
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

            // Handle paginated response
            if (response.data.content) {
                setNotifications(response.data.content);
            } else if (Array.isArray(response.data)) {
                setNotifications(response.data);
            } else {
                setNotifications([]);
            }
            setError('');
        } catch (err) {
            console.error('Failed to fetch notifications', err);
            setError('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (notificationId) => {
        try {
            await axios.put(`/api/notifications/${notificationId}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update local state
            setNotifications(notifications.map(n =>
                n.id === notificationId ? { ...n, isRead: true } : n
            ));
        } catch (err) {
            console.error('Failed to mark notification as read', err);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await axios.put('/api/notifications/mark-all-read', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Refresh notifications
            await fetchNotifications();
        } catch (err) {
            console.error('Failed to mark all as read', err);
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
        switch (type?.toUpperCase()) {
            case 'BOOKING_CREATED': return 'info';
            case 'BOOKING_APPROVED': return 'success';
            case 'BOOKING_REJECTED': return 'error';
            case 'BOOKING_CANCELLED': return 'warning';
            case 'VENUE_CREATED': return 'info';
            default: return 'default';
        }
    };

    const getTypeLabel = (type) => {
        if (!type) return 'NOTIFICATION';
        return type.replace(/_/g, ' ');
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <Box sx={{ width: '100%', m: 0, p: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    Notifications {unreadCount > 0 && `(${unreadCount} unread)`}
                </Typography>
                {unreadCount > 0 && (
                    <Button
                        variant="outlined"
                        onClick={handleMarkAllAsRead}
                        startIcon={<CheckCircleIcon />}
                    >
                        Mark All as Read
                    </Button>
                )}
            </Box>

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
                                        bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                                        '&:hover': { bgcolor: 'action.selected' },
                                        py: 2,
                                        cursor: notification.isRead ? 'default' : 'pointer'
                                    }}
                                    onClick={() => !notification.isRead && handleMarkAsRead(notification.id)}
                                >
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Typography
                                                        variant="subtitle1"
                                                        fontWeight={notification.isRead ? 400 : 600}
                                                    >
                                                        {notification.title}
                                                    </Typography>
                                                    <Chip
                                                        label={getTypeLabel(notification.type)}
                                                        size="small"
                                                        color={getTypeColor(notification.type)}
                                                    />
                                                </Box>
                                                {!notification.isRead && (
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleMarkAsRead(notification.id);
                                                        }}
                                                    >
                                                        <CheckCircleIcon fontSize="small" />
                                                    </IconButton>
                                                )}
                                            </Box>
                                        }
                                        secondary={
                                            <Box>
                                                <Typography variant="body2" sx={{ mt: 0.5 }}>
                                                    {notification.message}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                                                    {formatDateTime(notification.createdAt)}
                                                </Typography>
                                            </Box>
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
