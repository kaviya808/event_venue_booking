import React from 'react';
import { Typography, Box, Paper } from '@mui/material';

const Venues = () => {
    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Venues Management
            </Typography>
            <Paper sx={{ p: 3 }}>
                <Typography variant="body1">
                    Venues list will be displayed here.
                </Typography>
            </Paper>
        </Box>
    );
};

export default Venues;
