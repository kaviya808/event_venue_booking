import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
    Typography,
    Box,
    Paper,
    TextField,
    Button,
    Grid,
    Alert,
    CircularProgress,
    MenuItem
} from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CreateBooking = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [venues, setVenues] = useState([]);
    const navigate = useNavigate();
    const { token } = useAuth();

    useEffect(() => {
        const fetchVenues = async () => {
            try {
                const response = await axios.get('/api/venues', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setVenues(response.data);
            } catch (err) {
                console.error("Failed to fetch venues", err);
            }
        };
        fetchVenues();
    }, [token]);

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        setSuccess('');

        // Validate dates
        const startDate = new Date(data.startDatetime);
        const endDate = new Date(data.endDatetime);

        if (endDate <= startDate) {
            setError('End date and time must be after start date and time');
            setLoading(false);
            return;
        }

        try {
            const payload = {
                ...data,
                venueId: parseInt(data.venueId),
                numberOfAttendees: parseInt(data.numberOfAttendees)
            };

            await axios.post('/api/bookings', payload, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setSuccess('Booking created successfully!');
            setTimeout(() => {
                navigate('/bookings');
            }, 2000);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to create booking. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Create New Booking
            </Typography>
            <Paper sx={{ p: 3 }}>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

                <form onSubmit={handleSubmit(onSubmit)}>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <TextField
                                select
                                fullWidth
                                label="Select Venue"
                                defaultValue=""
                                {...register('venueId', { required: 'Venue is required' })}
                                error={!!errors.venueId}
                                helperText={errors.venueId?.message}
                            >
                                {venues.map((venue) => (
                                    <MenuItem key={venue.id} value={venue.id}>
                                        {venue.name} ({venue.location}) - Capacity: {venue.capacity}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Event Name"
                                {...register('eventName', { required: 'Event Name is required' })}
                                error={!!errors.eventName}
                                helperText={errors.eventName?.message}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={4}
                                label="Event Description"
                                {...register('eventDescription')}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                type="datetime-local"
                                label="Start Date & Time"
                                InputLabelProps={{ shrink: true }}
                                {...register('startDatetime', { required: 'Start Date is required' })}
                                error={!!errors.startDatetime}
                                helperText={errors.startDatetime?.message}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                type="datetime-local"
                                label="End Date & Time"
                                InputLabelProps={{ shrink: true }}
                                {...register('endDatetime', { required: 'End Date is required' })}
                                error={!!errors.endDatetime}
                                helperText={errors.endDatetime?.message}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                type="number"
                                label="Number of Attendees"
                                {...register('numberOfAttendees', {
                                    required: 'Number of Attendees is required',
                                    min: { value: 1, message: 'Must be at least 1' }
                                })}
                                error={!!errors.numberOfAttendees}
                                helperText={errors.numberOfAttendees?.message}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={3}
                                label="Special Requirements"
                                {...register('specialRequirements')}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <Button
                                type="submit"
                                variant="contained"
                                color="primary"
                                size="large"
                                disabled={loading}
                                fullWidth
                            >
                                {loading ? <CircularProgress size={24} /> : 'Create Booking'}
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </Paper>
        </Box>
    );
};

export default CreateBooking;
