import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
    Typography,
    Box,
    Paper,
    TextField,
    Button,
    Grid,
    Alert,
    CircularProgress
} from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CreateVenue = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { token } = useAuth();

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            // Convert amenities string to array
            const amenitiesArray = data.amenities ? data.amenities.split(',').map(item => item.trim()) : [];

            const payload = {
                ...data,
                amenities: amenitiesArray,
                capacity: parseInt(data.capacity),
                pricePerHour: parseFloat(data.pricePerHour)
            };

            await axios.post('/api/venues', payload, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setSuccess('Venue created successfully!');
            setTimeout(() => {
                navigate('/venues');
            }, 2000);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to create venue. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Create New Venue
            </Typography>
            <Paper sx={{ p: 3 }}>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

                <form onSubmit={handleSubmit(onSubmit)}>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Venue Name"
                                {...register('name', { required: 'Venue Name is required' })}
                                error={!!errors.name}
                                helperText={errors.name?.message}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={4}
                                label="Description"
                                {...register('description')}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Location (City/Area)"
                                {...register('location', { required: 'Location is required' })}
                                error={!!errors.location}
                                helperText={errors.location?.message}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Address"
                                {...register('address', { required: 'Address is required' })}
                                error={!!errors.address}
                                helperText={errors.address?.message}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                type="number"
                                label="Capacity"
                                {...register('capacity', {
                                    required: 'Capacity is required',
                                    min: { value: 1, message: 'Capacity must be at least 1' }
                                })}
                                error={!!errors.capacity}
                                helperText={errors.capacity?.message}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                type="number"
                                label="Price Per Hour"
                                InputProps={{ inputProps: { step: 0.01 } }}
                                {...register('pricePerHour', {
                                    required: 'Price is required',
                                    min: { value: 0, message: 'Price must be positive' }
                                })}
                                error={!!errors.pricePerHour}
                                helperText={errors.pricePerHour?.message}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Amenities (comma separated)"
                                placeholder="WiFi, Parking, Projector, Sound System"
                                {...register('amenities')}
                                helperText="Enter amenities separated by commas"
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Image URL"
                                {...register('imageUrl')}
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
                                {loading ? <CircularProgress size={24} /> : 'Create Venue'}
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </Paper>
        </Box>
    );
};

export default CreateVenue;
