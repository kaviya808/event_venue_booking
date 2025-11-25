import React from 'react';
import { Typography, Box, Paper } from '@mui/material';

const CreateBooking = () => {
    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Create New Booking
            </Typography>
            <Paper sx={{ p: 3 }}>
                <Typography variant="body1">
                    Booking creation form will be displayed here.
                </Typography>
            </Paper>
        </Box>
    );
};

export default CreateBooking;
