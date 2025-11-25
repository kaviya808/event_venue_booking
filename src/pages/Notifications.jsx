import React from 'react';
import { Typography, Box, Paper } from '@mui/material';

const Notifications = () => {
    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Notifications
            </Typography>
            <Paper sx={{ p: 3 }}>
                <Typography variant="body1">
                    User notifications will be displayed here.
                </Typography>
            </Paper>
        </Box>
    );
};

export default Notifications;
