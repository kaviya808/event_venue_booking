import React, { useState, useEffect } from 'react';
import {
    Typography,
    Box,
    Paper,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
    Alert,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Venues = () => {
    const navigate = useNavigate();
    const { token, user } = useAuth();
    console.log('Current User Roles (Venues):', user?.roles);
    const [venues, setVenues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editingVenue, setEditingVenue] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        location: '',
        address: '',
        capacity: '',
        pricePerHour: '',
        amenities: '',
        imageUrl: ''
    });

    // Role checks
    const isAdmin = user?.roles?.includes('ADMIN');
    const isManager = user?.roles?.includes('MANAGER');

    const canCreate = isAdmin || isManager;
    const canUpdate = isAdmin || isManager;
    const canDelete = isAdmin;
    const showActions = canUpdate || canDelete;

    // Fetch venues on mount
    useEffect(() => {
        fetchVenues();
    }, []);

    const fetchVenues = async () => {
        try {
            const response = await axios.get('/api/venues', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setVenues(response.data);
        } catch (err) {
            console.error('Failed to fetch venues', err);
            setError('Failed to load venues');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenEditDialog = (venue) => {
        setEditingVenue(venue);
        setFormData({
            name: venue.name,
            description: venue.description || '',
            location: venue.location,
            address: venue.address || '',
            capacity: venue.capacity,
            pricePerHour: venue.pricePerHour,
            amenities: venue.amenities || '',
            imageUrl: venue.imageUrl || ''
        });
        setEditDialogOpen(true);
    };

    const handleCloseEditDialog = () => {
        setEditDialogOpen(false);
        setEditingVenue(null);
        setError('');
    };

    const handleUpdate = async () => {
        try {
            await axios.put(`/api/venues/${editingVenue.id}`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Venue updated successfully');
            setEditDialogOpen(false);
            fetchVenues();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to update venue', err);
            setError('Failed to update venue');
        }
    };

    const handleDelete = async (venueId) => {
        if (!window.confirm('Are you sure you want to delete this venue?')) {
            return;
        }

        try {
            await axios.delete(`/api/venues/${venueId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Venue deleted successfully');
            fetchVenues();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to delete venue', err);
            setError('Failed to delete venue');
            setTimeout(() => setError(''), 3000);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }


    return (
        <Box sx={{ width: '100%', margin: 0, px: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    Venues Management
                </Typography>
                {canCreate && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => navigate('/venues/new')}
                    >
                        Create New Venue
                    </Button>
                )}
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'primary.main' }}>
                        <TableRow>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Name</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Location</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Capacity</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Price/Hour</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Available</TableCell>
                            {showActions && <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {venues.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={showActions ? 7 : 6} align="center">
                                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                                        No venues found. Create your first venue!
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            venues.map((venue) => (
                                <TableRow key={venue.id} hover>
                                    <TableCell>{venue.name}</TableCell>
                                    <TableCell>{venue.location}</TableCell>
                                    <TableCell>{venue.capacity}</TableCell>
                                    <TableCell>${venue.pricePerHour}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={venue.status}
                                            color={venue.status === 'ACTIVE' ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={venue.isAvailable ? 'Yes' : 'No'}
                                            color={venue.isAvailable ? 'success' : 'error'}
                                            size="small"
                                        />
                                    </TableCell>
                                    {showActions && (
                                        <TableCell>
                                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                {canUpdate && (
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        onClick={() => handleOpenEditDialog(venue)}
                                                        title="Edit"
                                                    >
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                )}
                                                {canDelete && (
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleDelete(venue.id)}
                                                        title="Delete"
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                )}
                                            </Box>
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Edit Venue Dialog */}
            <Dialog open={editDialogOpen} onClose={handleCloseEditDialog} maxWidth="sm" fullWidth>
                <DialogTitle>Edit Venue</DialogTitle>
                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    <TextField
                        fullWidth
                        label="Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        margin="normal"
                        multiline
                        rows={3}
                    />
                    <TextField
                        fullWidth
                        label="Location"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="Capacity"
                        type="number"
                        value={formData.capacity}
                        onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Price Per Hour"
                        type="number"
                        value={formData.pricePerHour}
                        onChange={(e) => setFormData({ ...formData, pricePerHour: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Amenities"
                        value={formData.amenities}
                        onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                        margin="normal"
                    />
                    <TextField
                        fullWidth
                        label="Image URL"
                        value={formData.imageUrl}
                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                        margin="normal"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseEditDialog}>Cancel</Button>
                    <Button onClick={handleUpdate} variant="contained" color="primary">
                        Update
                    </Button>
                </DialogActions>
            </Dialog>
        </Box >
    );
};

export default Venues;
