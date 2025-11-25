import React from 'react';
import { Typography, Box, Paper } from '@mui/material';

const Bookings = () => {
    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Bookings Management
            </Typography>
            <Paper sx={{ p: 3 }}>
                <Typography variant="body1">
                    Bookings list will be displayed here.
                </Typography>
            </Paper>
        </Box>
    );
};

export default Bookings;
