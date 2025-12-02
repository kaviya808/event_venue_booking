import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    FormLabel,
    RadioGroup,
    FormControlLabel,
    Radio,
    Box,
    Typography,
    Divider,
    CircularProgress,
    Alert,
    Paper,
    Grid,
    Chip,
    InputAdornment,
    IconButton,
    Collapse
} from '@mui/material';
import {
    CreditCard as CreditCardIcon,
    AccountBalance as BankIcon,
    Payment as UpiIcon,
    CheckCircle as CheckIcon,
    Error as ErrorIcon,
    Close as CloseIcon,
    LocalOffer as DiscountIcon
} from '@mui/icons-material';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import paymentService from '../services/paymentService';

const PaymentDialog = ({ open, onClose, booking, onPaymentSuccess, onPaymentFailure }) => {
    const [paymentMethod, setPaymentMethod] = useState('CREDIT_CARD');
    const [cardNumber, setCardNumber] = useState('');
    const [cardHolder, setCardHolder] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [cvv, setCvv] = useState('');
    const [discountCode, setDiscountCode] = useState('');
    const [appliedDiscountCode, setAppliedDiscountCode] = useState('');
    const [pricing, setPricing] = useState(null);
    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [paymentResult, setPaymentResult] = useState(null);
    const [discountError, setDiscountError] = useState('');

    // Load initial pricing
    useEffect(() => {
        if (booking && open) {
            loadPricing();
        }
    }, [booking, open]);

    const loadPricing = async (code = null) => {
        setLoading(true);
        setDiscountError('');
        try {
            const result = await paymentService.calculatePrice(booking.id, code);
            if (result.success) {
                setPricing(result.pricing);
                if (code && result.discountValid) {
                    setAppliedDiscountCode(code);
                } else if (code && !result.discountValid) {
                    setDiscountError('Invalid discount code');
                    setAppliedDiscountCode('');
                }
            }
        } catch (err) {
            setError('Failed to calculate pricing');
        } finally {
            setLoading(false);
        }
    };

    const handleApplyDiscount = () => {
        if (discountCode.trim()) {
            loadPricing(discountCode.trim());
        }
    };

    const handleRemoveDiscount = () => {
        setDiscountCode('');
        setAppliedDiscountCode('');
        setDiscountError('');
        loadPricing(null);
    };

    const handlePayment = async () => {
        setProcessing(true);
        setError('');

        try {
            const paymentData = {
                bookingId: booking.id,
                paymentMethod,
                discountCode: appliedDiscountCode || null,
                cardNumber: paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD' ? cardNumber : null,
                cardHolderName: paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD' ? cardHolder : null,
                expiryDate: paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD' ? expiryDate : null,
                cvv: paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD' ? cvv : null
            };

            const result = await paymentService.processPayment(paymentData);

            if (result.success && result.payment.paymentStatus === 'COMPLETED') {
                setSuccess(true);
                setPaymentResult(result.payment);
                setTimeout(() => {
                    onPaymentSuccess && onPaymentSuccess(result.payment);
                }, 2000);
            } else {
                setError(result.payment.failureReason || 'Payment failed. Please try again.');
                setPaymentResult(result.payment);
                onPaymentFailure && onPaymentFailure(result.payment);
            }
        } catch (err) {
            setError(err.message || 'Payment failed. Please try again.');
            onPaymentFailure && onPaymentFailure(null);
        } finally {
            setProcessing(false);
        }
    };

    const handleRetry = async () => {
        if (paymentResult && paymentResult.id) {
            setProcessing(true);
            setError('');

            try {
                const result = await paymentService.retryPayment(paymentResult.id);

                if (result.success && result.payment.paymentStatus === 'COMPLETED') {
                    setSuccess(true);
                    setPaymentResult(result.payment);
                    setTimeout(() => {
                        onPaymentSuccess && onPaymentSuccess(result.payment);
                    }, 2000);
                } else {
                    setError(result.payment.failureReason || 'Payment retry failed. Please try again.');
                    setPaymentResult(result.payment);
                }
            } catch (err) {
                setError(err.message || 'Payment retry failed. Please try again.');
            } finally {
                setProcessing(false);
            }
        }
    };

    const getPaymentMethodIcon = (method) => {
        switch (method) {
            case 'CREDIT_CARD':
            case 'DEBIT_CARD':
                return <CreditCardIcon />;
            case 'UPI':
                return <UpiIcon />;
            case 'NET_BANKING':
                return <BankIcon />;
            default:
                return <CreditCardIcon />;
        }
    };

    if (!booking) return null;

    return (
        <Dialog
            open={open}
            onClose={success ? null : onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    p: 0.5
                }
            }}
        >
            <Paper sx={{ borderRadius: 2.5, p: 3, background: '#ffffff' }}>
                {success ? (
                    // Success State
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <CheckIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
                        <Typography variant="h4" gutterBottom color="success.main">
                            Payment Successful!
                        </Typography>
                        <Typography variant="body1" color="text.secondary" paragraph>
                            Transaction ID: {paymentResult?.transactionId}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Redirecting to your bookings...
                        </Typography>
                    </Box>
                ) : (
                    <>
                        <DialogTitle sx={{ p: 0, pb: 2 }}>
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                                <Typography variant="h5" fontWeight="bold">
                                    Complete Payment
                                </Typography>
                                <IconButton onClick={onClose} size="small">
                                    <CloseIcon />
                                </IconButton>
                            </Box>
                        </DialogTitle>

                        <DialogContent sx={{ p: 0 }}>
                            {/* Booking Summary */}
                            <Paper elevation={0} sx={{ bgcolor: 'grey.50', p: 2, mb: 3, borderRadius: 2 }}>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                    Booking Summary
                                </Typography>
                                <Typography variant="h6" gutterBottom>
                                    {booking.eventName}
                                </Typography>
                                <Grid container spacing={1}>
                                    <Grid item xs={6}>
                                        <Typography variant="body2" color="text.secondary">
                                            Venue
                                        </Typography>
                                        <Typography variant="body2" fontWeight="medium">
                                            {booking.venueName}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="body2" color="text.secondary">
                                            Booking ID
                                        </Typography>
                                        <Typography variant="body2" fontWeight="medium">
                                            #{booking.id}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2" color="text.secondary">
                                            Duration
                                        </Typography>
                                        <Typography variant="body2" fontWeight="medium">
                                            {new Date(booking.startDatetime).toLocaleString()} - {new Date(booking.endDatetime).toLocaleString()}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Paper>

                            {/* Price Breakdown */}
                            {loading ? (
                                <Box display="flex" justifyContent="center" py={3}>
                                    <CircularProgress />
                                </Box>
                            ) : pricing && (
                                <Paper elevation={0} sx={{ bgcolor: 'grey.50', p: 2, mb: 3, borderRadius: 2 }}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Price Breakdown
                                    </Typography>

                                    <Box sx={{ mt: 2 }}>
                                        <Box display="flex" justifyContent="space-between" mb={1}>
                                            <Typography variant="body2">Subtotal</Typography>
                                            <Typography variant="body2" fontWeight="medium">
                                                ₹{pricing.subtotal?.toFixed(2)}
                                            </Typography>
                                        </Box>

                                        {/* Discount Code Input */}
                                        {!appliedDiscountCode && (
                                            <Box mb={2}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    placeholder="Enter discount code"
                                                    value={discountCode}
                                                    onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                                                    error={!!discountError}
                                                    helperText={discountError}
                                                    InputProps={{
                                                        startAdornment: (
                                                            <InputAdornment position="start">
                                                                <DiscountIcon fontSize="small" />
                                                            </InputAdornment>
                                                        ),
                                                        endAdornment: (
                                                            <InputAdornment position="end">
                                                                <Button
                                                                    size="small"
                                                                    onClick={handleApplyDiscount}
                                                                    disabled={!discountCode.trim()}
                                                                >
                                                                    Apply
                                                                </Button>
                                                            </InputAdornment>
                                                        )
                                                    }}
                                                />
                                            </Box>
                                        )}

                                        {/* Applied Discount */}
                                        {appliedDiscountCode && (
                                            <Box display="flex" justifyContent="space-between" mb={1}>
                                                <Box display="flex" alignItems="center" gap={1}>
                                                    <Typography variant="body2" color="success.main">
                                                        Discount ({appliedDiscountCode})
                                                    </Typography>
                                                    <Chip
                                                        label="Remove"
                                                        size="small"
                                                        onDelete={handleRemoveDiscount}
                                                        color="success"
                                                        variant="outlined"
                                                    />
                                                </Box>
                                                <Typography variant="body2" fontWeight="medium" color="success.main">
                                                    -₹{pricing.discountAmount?.toFixed(2)}
                                                </Typography>
                                            </Box>
                                        )}

                                        <Box display="flex" justifyContent="space-between" mb={1}>
                                            <Typography variant="body2">
                                                GST ({pricing.gstPercentage?.toFixed(0)}%)
                                            </Typography>
                                            <Typography variant="body2" fontWeight="medium">
                                                ₹{pricing.gstAmount?.toFixed(2)}
                                            </Typography>
                                        </Box>

                                        <Divider sx={{ my: 1.5 }} />

                                        <Box display="flex" justifyContent="space-between">
                                            <Typography variant="h6" fontWeight="bold">
                                                Total Amount
                                            </Typography>
                                            <Typography variant="h6" fontWeight="bold" color="primary">
                                                ₹{pricing.totalAmount?.toFixed(2)}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Paper>
                            )}

                            {/* Error Alert */}
                            {error && (
                                <Alert
                                    severity="error"
                                    sx={{ mb: 3 }}
                                    action={
                                        paymentResult?.paymentStatus === 'FAILED' && (
                                            <Button color="inherit" size="small" onClick={handleRetry} disabled={processing}>
                                                Retry
                                            </Button>
                                        )
                                    }
                                >
                                    {error}
                                    {paymentResult?.paymentStatus === 'FAILED' && (
                                        <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                            Your booking has been cancelled. You can retry the payment to restore your booking.
                                        </Typography>
                                    )}
                                </Alert>
                            )}

                            {/* Payment Method Selection */}
                            <Box mb={3}>
                                <FormControl component="fieldset" fullWidth>
                                    <FormLabel component="legend" sx={{ mb: 1, fontWeight: 'medium' }}>
                                        Payment Method
                                    </FormLabel>
                                    <RadioGroup
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                    >
                                        <Grid container spacing={2}>
                                            {['CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'NET_BANKING'].map((method) => (
                                                <Grid item xs={6} key={method}>
                                                    <Paper
                                                        elevation={paymentMethod === method ? 3 : 0}
                                                        sx={{
                                                            p: 2,
                                                            cursor: 'pointer',
                                                            border: 2,
                                                            borderColor: paymentMethod === method ? 'primary.main' : 'grey.200',
                                                            bgcolor: paymentMethod === method ? 'primary.50' : 'transparent',
                                                            transition: 'all 0.3s'
                                                        }}
                                                        onClick={() => setPaymentMethod(method)}
                                                    >
                                                        <FormControlLabel
                                                            value={method}
                                                            control={<Radio />}
                                                            label={
                                                                <Box display="flex" alignItems="center" gap={1}>
                                                                    {getPaymentMethodIcon(method)}
                                                                    <Typography variant="body2">
                                                                        {method.replace('_', ' ')}
                                                                    </Typography>
                                                                </Box>
                                                            }
                                                            sx={{ m: 0, width: '100%' }}
                                                        />
                                                    </Paper>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    </RadioGroup>
                                </FormControl>
                            </Box>

                            {/* Card Details (for card payments) */}
                            {(paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD') && (
                                <Box>
                                    <Typography variant="subtitle2" gutterBottom fontWeight="medium">
                                        Card Details
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth
                                                label="Card Number"
                                                value={cardNumber}
                                                onChange={(e) => setCardNumber(e.target.value)}
                                                placeholder="1234 5678 9012 3456"
                                                inputProps={{ maxLength: 16 }}
                                            />
                                        </Grid>
                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth
                                                label="Card Holder Name"
                                                value={cardHolder}
                                                onChange={(e) => setCardHolder(e.target.value)}
                                            />
                                        </Grid>
                                        <Grid item xs={6}>
                                            <TextField
                                                fullWidth
                                                label="Expiry Date"
                                                value={expiryDate}
                                                onChange={(e) => {
                                                    let value = e.target.value.replace(/\D/g, '');
                                                    if (value.length >= 2) {
                                                        value = value.slice(0, 2) + '/' + value.slice(2, 4);
                                                    }
                                                    setExpiryDate(value);
                                                }}
                                                placeholder="MM/YY"
                                                inputProps={{ maxLength: 5 }}
                                            />
                                        </Grid>
                                        <Grid item xs={6}>
                                            <TextField
                                                fullWidth
                                                label="CVV"
                                                value={cvv}
                                                onChange={(e) => setCvv(e.target.value)}
                                                type="password"
                                                inputProps={{ maxLength: 3 }}
                                            />
                                        </Grid>
                                    </Grid>
                                </Box>
                            )}
                        </DialogContent>

                        <DialogActions sx={{ p: 0, pt: 3 }}>
                            <Button onClick={onClose} disabled={processing}>
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                onClick={handlePayment}
                                disabled={processing || loading || !pricing}
                                size="large"
                                sx={{
                                    px: 4,
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #5568d3 0%, #63397a 100%)'
                                    }
                                }}
                            >
                                {processing ? (
                                    <>
                                        <CircularProgress size={20} sx={{ mr: 1, color: 'white' }} />
                                        Processing...
                                    </>
                                ) : (
                                    `Pay ₹${pricing?.totalAmount?.toFixed(2) || '0.00'}`
                                )}
                            </Button>
                        </DialogActions>
                    </>
                )}
            </Paper>
        </Dialog>
    );
};

export default PaymentDialog;
