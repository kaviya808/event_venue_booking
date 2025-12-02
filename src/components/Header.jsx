import React, { useState, useEffect } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    Box,
    IconButton,
    Menu,
    MenuItem,
    Avatar,
    Divider,
    Badge,
} from '@mui/material';
import {
    Notifications as NotificationsIcon,
    AccountCircle,
    ExitToApp,
    Dashboard as DashboardIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Header = () => {
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [notificationAnchorEl, setNotificationAnchorEl] = React.useState(null);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const navigate = useNavigate();
    const { user, logout, token } = useAuth();

    // Fetch unread count
    const fetchUnreadCount = async () => {
        try {
            const response = await axios.get('/api/notifications/unread-count', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUnreadCount(response.data.count || 0);
        } catch (err) {
            console.error('Failed to fetch unread count', err);
        }
    };

    // Fetch recent notifications for dropdown
    const fetchRecentNotifications = async () => {
        try {
            const response = await axios.get('/api/notifications?page=0&size=5', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.content) {
                setNotifications(response.data.content);
            } else if (Array.isArray(response.data)) {
                setNotifications(response.data.slice(0, 5));
            }
        } catch (err) {
            console.error('Failed to fetch notifications', err);
        }
    };

    // Fetch on mount and every 30 seconds
    useEffect(() => {
        if (token) {
            fetchUnreadCount();
            fetchRecentNotifications();

            const interval = setInterval(() => {
                fetchUnreadCount();
                fetchRecentNotifications();
            }, 30000); // Refresh every 30 seconds

            return () => clearInterval(interval);
        }
    }, [token]);

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
        handleClose();
    };

    const handleNotificationClick = (event) => {
        setNotificationAnchorEl(event.currentTarget);
        fetchRecentNotifications(); // Refresh when opening
    };

    const handleNotificationClose = () => {
        setNotificationAnchorEl(null);
    };

    const handleNotificationItemClick = async (notificationId) => {
        try {
            // Mark as read
            await axios.put(`/api/notifications/${notificationId}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Refresh data
            await fetchUnreadCount();
            await fetchRecentNotifications();
        } catch (err) {
            console.error('Failed to mark notification as read', err);
        }
        handleNotificationClose();
    };

    const formatTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const secondsAgo = Math.floor((now - date) / 1000);

        if (secondsAgo < 60) return 'Just now';
        if (secondsAgo < 3600) return `${Math.floor(secondsAgo / 60)} mins ago`;
        if (secondsAgo < 86400) return `${Math.floor(secondsAgo / 3600)} hours ago`;
        return `${Math.floor(secondsAgo / 86400)} days ago`;
    };

    return (
        <AppBar position="sticky" elevation={2}>
            <Toolbar>
                <DashboardIcon sx={{ mr: 2 }} />
                <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
                    Event Venue Booking
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <IconButton color="inherit" onClick={handleNotificationClick}>
                        <Badge badgeContent={unreadCount} color="error">
                            <NotificationsIcon />
                        </Badge>
                    </IconButton>

                    <Menu
                        anchorEl={notificationAnchorEl}
                        open={Boolean(notificationAnchorEl)}
                        onClose={handleNotificationClose}
                        PaperProps={{
                            elevation: 3,
                            sx: { mt: 1.5, width: 320, maxHeight: 400 },
                        }}
                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    >
                        <Box sx={{ p: 2, borderBottom: '1px solid #eee' }}>
                            <Typography variant="subtitle1" fontWeight={600}>
                                Notifications
                            </Typography>
                        </Box>
                        {notifications.length === 0 ? (
                            <MenuItem disabled>
                                <Typography variant="body2">No new notifications</Typography>
                            </MenuItem>
                        ) : (
                            notifications.map((notification) => (
                                <MenuItem
                                    key={notification.id}
                                    onClick={() => handleNotificationItemClick(notification.id)}
                                    sx={{
                                        whiteSpace: 'normal',
                                        bgcolor: notification.isRead ? 'transparent' : 'action.hover'
                                    }}
                                >
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                        <Typography variant="body2" fontWeight={notification.isRead ? 400 : 600}>
                                            {notification.title || notification.message}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {formatTimeAgo(notification.createdAt)}
                                        </Typography>
                                    </Box>
                                </MenuItem>
                            ))
                        )}
                        <Divider />
                        <MenuItem onClick={() => { navigate('/notifications'); handleNotificationClose(); }} sx={{ justifyContent: 'center' }}>
                            <Typography variant="body2" color="primary" fontWeight={600}>
                                View All Notifications
                            </Typography>
                        </MenuItem>
                    </Menu>

                    <IconButton
                        size="large"
                        onClick={handleMenu}
                        color="inherit"
                    >
                        <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                            {user?.firstName?.charAt(0)}
                        </Avatar>
                    </IconButton>
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleClose}
                        PaperProps={{
                            elevation: 3,
                            sx: { mt: 1.5, minWidth: 200 },
                        }}
                    >
                        <Box sx={{ px: 2, py: 1 }}>
                            <Typography variant="subtitle1" fontWeight={600}>
                                {user?.firstName} {user?.lastName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {user?.email}
                            </Typography>
                            <Typography variant="caption" color="primary">
                                Role: {user?.roles?.join(', ')}
                            </Typography>
                        </Box>
                        <Divider />
                        <MenuItem onClick={() => { navigate('/profile'); handleClose(); }}>
                            <AccountCircle sx={{ mr: 2 }} />
                            My Profile
                        </MenuItem>
                        <MenuItem onClick={handleLogout}>
                            <ExitToApp sx={{ mr: 2 }} />
                            Logout
                        </MenuItem>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Header;
