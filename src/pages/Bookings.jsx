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
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

const Bookings = () => {
    const navigate = useNavigate();
    const { token, user } = useAuth();
    console.log('Current User Roles:', user?.roles);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [editFormData, setEditFormData] = useState({
        eventName: '',
        eventDescription: '',
        numberOfAttendees: ''
    });
    // Role checks
    const isAdmin = user?.roles?.includes('ADMIN');
    const isManager = user?.roles?.includes('MANAGER');

    // Everyone can create bookings (User, Manager, Admin)
    const canCreate = true;
    const canUpdate = isAdmin || isManager;
    const canDelete = isAdmin;
    const canApprove = isAdmin || isManager;
    const showActions = canUpdate || canDelete || canApprove;

    // Fetch bookings on mount
    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await axios.get('/api/bookings', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBookings(response.data);
        } catch (err) {
            console.error('Failed to fetch bookings', err);
            setError('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenEditDialog = (booking) => {
        setSelectedBooking(booking);
        setEditFormData({
            eventName: booking.eventName,
            eventDescription: booking.eventDescription || '',
            numberOfAttendees: booking.numberOfAttendees
        });
        setEditDialogOpen(true);
    };

    const handleCloseEditDialog = () => {
        setEditDialogOpen(false);
        setSelectedBooking(null);
        setError('');
    };

    const handleUpdate = async () => {
        try {
            // Note: You'll need to create an update endpoint in the backend
            // For now, this is a placeholder
            await axios.put(`/api/bookings/${selectedBooking.id}`, editFormData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Booking updated successfully');
            setEditDialogOpen(false);
            fetchBookings();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to update booking', err);
            setError('Failed to update booking');
        }
    };

    const handleApprove = async (bookingId) => {
        try {
            await axios.put(`/api/bookings/${bookingId}/approve`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Booking approved successfully');
            fetchBookings();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to approve booking', err);
            setError('Failed to approve booking');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleReject = async () => {
        if (!selectedBooking) return;

        try {
            await axios.put(`/api/bookings/${selectedBooking.id}/reject`, null, {
                params: { reason: rejectionReason },
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Booking rejected successfully');
            setRejectDialogOpen(false);
            setRejectionReason('');
            setSelectedBooking(null);
            fetchBookings();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to reject booking', err);
            setError('Failed to reject booking');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleDelete = async (bookingId) => {
        if (!window.confirm('Are you sure you want to delete this booking?')) {
            return;
        }

        try {
            await axios.delete(`/api/bookings/${bookingId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Booking deleted successfully');
            fetchBookings();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to delete booking', err);
            setError('Failed to delete booking');
            setTimeout(() => setError(''), 3000);
        }
    };

    const openRejectDialog = (booking) => {
        setSelectedBooking(booking);
        setRejectDialogOpen(true);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING': return 'warning';
            case 'APPROVED': return 'success';
            case 'REJECTED': return 'error';
            case 'CANCELLED': return 'default';
            case 'COMPLETED': return 'info';
            default: return 'default';
        }
    };

    const formatDateTime = (dateTimeString) => {
        try {
            return format(new Date(dateTimeString), 'MMM dd, yyyy HH:mm');
        } catch {
            return dateTimeString;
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
        <Box sx={{ maxWidth: '1400px', margin: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    Bookings Management
                </Typography>
                {canCreate && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => navigate('/bookings/new')}
                    >
                        Create New Booking
                    </Button>
                )}
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'primary.main' }}>
                        <TableRow>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Event Name</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Venue</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Start Date</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>End Date</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Attendees</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Total Price</TableCell>

                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                            {showActions && <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {bookings.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={showActions ? 8 : 7} align="center">
                                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                                        No bookings found. Create your first booking!
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            bookings.map((booking) => (
                                <TableRow key={booking.id} hover>
                                    <TableCell>{booking.eventName}</TableCell>
                                    <TableCell>{booking.venue?.name || 'N/A'}</TableCell>
                                    <TableCell>{formatDateTime(booking.startDatetime)}</TableCell>
                                    <TableCell>{formatDateTime(booking.endDatetime)}</TableCell>
                                    <TableCell>{booking.numberOfAttendees}</TableCell>
                                    <TableCell>${booking.totalPrice}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={booking.status}
                                            color={getStatusColor(booking.status)}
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
                                                        onClick={() => handleOpenEditDialog(booking)}
                                                        title="Edit"
                                                    >
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                )}
                                                {canApprove && booking.status === 'PENDING' && (
                                                    <>
                                                        <IconButton
                                                            size="small"
                                                            color="success"
                                                            onClick={() => handleApprove(booking.id)}
                                                            title="Approve"
                                                        >
                                                            <CheckIcon fontSize="small" />
                                                        </IconButton>
                                                        <IconButton
                                                            size="small"
                                                            color="warning"
                                                            onClick={() => openRejectDialog(booking)}
                                                            title="Reject"
                                                        >
                                                            <CloseIcon fontSize="small" />
                                                        </IconButton>
                                                    </>
                                                )}
                                                {canDelete && (
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleDelete(booking.id)}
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

            {/* Edit Booking Dialog */}
            <Dialog open={editDialogOpen} onClose={handleCloseEditDialog} maxWidth="sm" fullWidth>
                <DialogTitle>Edit Booking</DialogTitle>
                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    <TextField
                        fullWidth
                        label="Event Name"
                        value={editFormData.eventName}
                        onChange={(e) => setEditFormData({ ...editFormData, eventName: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Event Description"
                        value={editFormData.eventDescription}
                        onChange={(e) => setEditFormData({ ...editFormData, eventDescription: e.target.value })}
                        margin="normal"
                        multiline
                        rows={3}
                    />
                    <TextField
                        fullWidth
                        label="Number of Attendees"
                        type="number"
                        value={editFormData.numberOfAttendees}
                        onChange={(e) => setEditFormData({ ...editFormData, numberOfAttendees: e.target.value })}
                        margin="normal"
                        required
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseEditDialog}>Cancel</Button>
                    <Button onClick={handleUpdate} variant="contained" color="primary">
                        Update
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Reject Dialog */}
            <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)}>
                <DialogTitle>Reject Booking</DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        label="Rejection Reason"
                        multiline
                        rows={4}
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        margin="normal"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleReject} variant="contained" color="error">
                        Reject
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Bookings;
