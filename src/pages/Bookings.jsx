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
    TextField,
    TablePagination,
    InputAdornment
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import CancelIcon from '@mui/icons-material/Cancel';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import paymentService from '../services/paymentService';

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
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [bookingToDelete, setBookingToDelete] = useState(null);

    // Pagination and Search state
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchQuery, setSearchQuery] = useState('');
    const [totalElements, setTotalElements] = useState(0);

    // New state for cancellation and refund
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [cancellationReason, setCancellationReason] = useState('');
    const [refundDialogOpen, setRefundDialogOpen] = useState(false);
    const [refundPaymentDetails, setRefundPaymentDetails] = useState(null);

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

    // Fetch bookings on mount and when params change
    useEffect(() => {
        fetchBookings();
    }, [page, rowsPerPage, searchQuery]);

    const fetchBookings = async () => {
        try {
            const response = await axios.get('/api/bookings', {
                params: {
                    page: page,
                    size: rowsPerPage,
                    search: searchQuery
                },
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.content) {
                setBookings(response.data.content);
                setTotalElements(response.data.totalElements);
            } else {
                setBookings(response.data);
                setTotalElements(response.data.length);
            }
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

    const handleDeleteClick = (booking) => {
        setBookingToDelete(booking);
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!bookingToDelete) return;

        try {
            await axios.delete(`/api/bookings/${bookingToDelete.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Booking deleted successfully');
            fetchBookings();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to delete booking', err);
            setError('Failed to delete booking');
            setTimeout(() => setError(''), 3000);
        } finally {
            setDeleteDialogOpen(false);
            setBookingToDelete(null);
        }
    };

    const openRejectDialog = (booking) => {
        setSelectedBooking(booking);
        setRejectDialogOpen(true);
    };

    // New Handlers for Cancel and Refund
    const handleCancelClick = (booking) => {
        setSelectedBooking(booking);
        setCancelDialogOpen(true);
    };

    const handleCancel = async () => {
        if (!selectedBooking) return;

        try {
            await axios.put(`/api/bookings/${selectedBooking.id}/cancel`, null, {
                params: { reason: cancellationReason },
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Booking cancelled successfully');
            setCancelDialogOpen(false);
            setCancellationReason('');
            setSelectedBooking(null);
            fetchBookings();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to cancel booking', err);
            setError('Failed to cancel booking');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleRefundClick = async (booking) => {
        try {
            setLoading(true);
            const payment = await paymentService.getPaymentByBooking(booking.id);

            if (payment.paymentStatus === 'COMPLETED') {
                setRefundPaymentDetails(payment);
                setRefundDialogOpen(true);
            } else if (payment.paymentStatus === 'REFUNDED') {
                setError('Payment has already been refunded');
                setTimeout(() => setError(''), 3000);
            } else {
                setError('No completed payment found for this booking');
                setTimeout(() => setError(''), 3000);
            }
        } catch (err) {
            console.error('Failed to fetch payment details', err);
            setError('Failed to fetch payment details or payment not found');
            setTimeout(() => setError(''), 3000);
        } finally {
            setLoading(false);
        }
    };

    const handleProcessRefund = async () => {
        if (!refundPaymentDetails) return;

        try {
            await axios.post(`/api/payments/${refundPaymentDetails.id}/refund`, null, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Refund processed successfully');
            setRefundDialogOpen(false);
            setRefundPaymentDetails(null);
            fetchBookings(); // Refresh to update status if needed
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to process refund', err);
            setError('Failed to process refund');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
        setPage(0);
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
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        size="small"
                        placeholder="Search bookings..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon />
                                </InputAdornment>
                            ),
                        }}
                    />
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
                                                {canApprove && (booking.status === 'PENDING' || booking.status === 'PENDING_PAYMENT') && (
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

                                                {/* Cancel Action for Approved Bookings */}
                                                {(canApprove || isAdmin) && booking.status === 'APPROVED' && (
                                                    <IconButton
                                                        size="small"
                                                        color="warning"
                                                        onClick={() => handleCancelClick(booking)}
                                                        title="Cancel Booking"
                                                    >
                                                        <CancelIcon fontSize="small" />
                                                    </IconButton>
                                                )}

                                                {/* Refund Action for Cancelled Bookings */}
                                                {(canApprove || isAdmin) && booking.status === 'CANCELLED' && (
                                                    <IconButton
                                                        size="small"
                                                        color="info"
                                                        onClick={() => handleRefundClick(booking)}
                                                        title="Process Refund"
                                                    >
                                                        <CurrencyExchangeIcon fontSize="small" />
                                                    </IconButton>
                                                )}

                                                {canDelete && (
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleDeleteClick(booking)}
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
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={totalElements}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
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

            {/* Cancel Dialog */}
            <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
                <DialogTitle>Cancel Booking</DialogTitle>
                <DialogContent>
                    <Typography gutterBottom>
                        Are you sure you want to cancel this booking? This will notify the user.
                    </Typography>
                    <TextField
                        fullWidth
                        label="Cancellation Reason"
                        multiline
                        rows={4}
                        value={cancellationReason}
                        onChange={(e) => setCancellationReason(e.target.value)}
                        margin="normal"
                        required
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setCancelDialogOpen(false)}>Abort</Button>
                    <Button onClick={handleCancel} variant="contained" color="error">
                        Cancel Booking
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Refund Dialog */}
            <Dialog open={refundDialogOpen} onClose={() => setRefundDialogOpen(false)}>
                <DialogTitle>Process Refund</DialogTitle>
                <DialogContent>
                    <Typography gutterBottom>
                        Initiate refund for the following payment?
                    </Typography>
                    {refundPaymentDetails && (
                        <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                            <Typography variant="body2"><strong>Transaction ID:</strong> {refundPaymentDetails.transactionId}</Typography>
                            <Typography variant="body2"><strong>Amount:</strong> ₹{refundPaymentDetails.totalAmount}</Typography>
                            <Typography variant="body2"><strong>Date:</strong> {formatDateTime(refundPaymentDetails.paymentDate)}</Typography>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRefundDialogOpen(false)}>Close</Button>
                    <Button onClick={handleProcessRefund} variant="contained" color="primary">
                        Confirm Refund
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete the booking for "{bookingToDelete?.eventName}"?
                        This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleConfirmDelete} variant="contained" color="error">
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Bookings;
