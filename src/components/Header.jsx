import React from 'react';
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

const Header = () => {
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [notificationAnchorEl, setNotificationAnchorEl] = React.useState(null);
    const navigate = useNavigate();
    const { user, logout } = useAuth();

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
    };

    const handleNotificationClose = () => {
        setNotificationAnchorEl(null);
    };

    // Mock notifications based on role
    const getNotifications = () => {
        const roles = user?.roles || [];
        if (roles.includes('ADMIN')) {
            return [
                { id: 1, text: 'New venue "Grand Hall" created', time: '5 mins ago', read: false },
                { id: 2, text: 'User registration request: John Doe', time: '1 hour ago', read: false },
                { id: 3, text: 'System maintenance scheduled', time: '2 hours ago', read: true },
            ];
        } else if (roles.includes('MANAGER')) {
            return [
                { id: 1, text: 'Booking #123 approved', time: '10 mins ago', read: false },
                { id: 2, text: 'New review for "Sunset Garden"', time: '3 hours ago', read: true },
            ];
        } else {
            return [
                { id: 1, text: 'Your booking #456 is confirmed', time: '1 day ago', read: false },
                { id: 2, text: 'Reminder: Event tomorrow', time: '2 days ago', read: true },
            ];
        }
    };

    const notifications = getNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;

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
                                <MenuItem key={notification.id} onClick={handleNotificationClose} sx={{ whiteSpace: 'normal' }}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                        <Typography variant="body2" fontWeight={notification.read ? 400 : 600}>
                                            {notification.text}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {notification.time}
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
