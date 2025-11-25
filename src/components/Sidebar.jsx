import React from 'react';
import {
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Divider,
    Box,
    Collapse,
} from '@mui/material';
import {
    Dashboard,
    Event,
    Place,
    People,
    ExpandLess,
    ExpandMore,
    Add,
    List as ListIcon,
    Settings,
    Notifications,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const drawerWidth = 240;

const Sidebar = () => {
    const [bookingsOpen, setBookingsOpen] = React.useState(false);
    const [venuesOpen, setVenuesOpen] = React.useState(false);
    const navigate = useNavigate();
    const { hasRole } = useAuth();

    const menuItems = [
        {
            text: 'Dashboard',
            icon: <Dashboard />,
            path: '/dashboard',
            roles: ['ADMIN', 'MANAGER', 'USER'],
        },
        {
            text: 'Venues',
            icon: <Place />,
            roles: ['ADMIN', 'MANAGER', 'USER'],
            subItems: [
                { text: 'All Venues', icon: <ListIcon />, path: '/venues' },
                { text: 'Add Venue', icon: <Add />, path: '/venues/new', roles: ['ADMIN', 'MANAGER'] },
            ],
        },
        {
            text: 'Bookings',
            icon: <Event />,
            roles: ['ADMIN', 'MANAGER', 'USER'],
            subItems: [
                { text: 'All Bookings', icon: <ListIcon />, path: '/bookings' },
                { text: 'New Booking', icon: <Add />, path: '/bookings/new' },
            ],
        },
        {
            text: 'Users',
            icon: <People />,
            path: '/users',
            roles: ['ADMIN'],
        },
        {
            text: 'Notifications',
            icon: <Notifications />,
            path: '/notifications',
            roles: ['ADMIN', 'MANAGER', 'USER'],
        },
    ];

    const handleClick = (item) => {
        if (item.text === 'Bookings') {
            setBookingsOpen(!bookingsOpen);
        } else if (item.text === 'Venues') {
            setVenuesOpen(!venuesOpen);
        } else if (item.path) {
            navigate(item.path);
        }
    };

    const handleSubItemClick = (path) => {
        navigate(path);
    };

    const hasAccess = (roles) => {
        if (!roles || roles.length === 0) return true;
        return roles.some(role => hasRole(role));
    };

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    top: 64,
                    borderRight: '1px solid rgba(0, 0, 0, 0.12)',
                },
            }}
        >
            <Box sx={{ overflow: 'auto', mt: 2 }}>
                <List>
                    {menuItems.map((item) => {
                        if (!hasAccess(item.roles)) return null;

                        return (
                            <React.Fragment key={item.text}>
                                <ListItem disablePadding>
                                    <ListItemButton onClick={() => handleClick(item)}>
                                        <ListItemIcon>{item.icon}</ListItemIcon>
                                        <ListItemText primary={item.text} />
                                        {item.subItems && (
                                            item.text === 'Bookings' ? (bookingsOpen ? <ExpandLess /> : <ExpandMore />) :
                                                item.text === 'Venues' ? (venuesOpen ? <ExpandLess /> : <ExpandMore />) : null
                                        )}
                                    </ListItemButton>
                                </ListItem>

                                {item.subItems && (
                                    <Collapse
                                        in={item.text === 'Bookings' ? bookingsOpen : item.text === 'Venues' ? venuesOpen : false}
                                        timeout="auto"
                                        unmountOnExit
                                    >
                                        <List component="div" disablePadding>
                                            {item.subItems.map((subItem) => {
                                                if (!hasAccess(subItem.roles)) return null;
                                                return (
                                                    <ListItemButton
                                                        key={subItem.text}
                                                        sx={{ pl: 4 }}
                                                        onClick={() => handleSubItemClick(subItem.path)}
                                                    >
                                                        <ListItemIcon>{subItem.icon}</ListItemIcon>
                                                        <ListItemText primary={subItem.text} />
                                                    </ListItemButton>
                                                );
                                            })}
                                        </List>
                                    </Collapse>
                                )}
                            </React.Fragment>
                        );
                    })}
                </List>
            </Box>
        </Drawer>
    );
};

export default Sidebar;
