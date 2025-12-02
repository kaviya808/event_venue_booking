import axios from 'axios';

const API_URL = '/api/payments';

const paymentService = {
    // Calculate price with optional discount code
    calculatePrice: async (bookingId, discountCode = null) => {
        try {
            const params = { bookingId };
            if (discountCode) {
                params.discountCode = discountCode;
            }
            const response = await axios.post(`${API_URL}/calculate`, null, {
                params,
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Process payment
    processPayment: async (paymentData) => {
        try {
            const response = await axios.post(API_URL, paymentData, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Get payment by booking ID
    getPaymentByBooking: async (bookingId) => {
        try {
            const response = await axios.get(`${API_URL}/booking/${bookingId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Retry failed payment
    retryPayment: async (paymentId) => {
        try {
            const response = await axios.post(`${API_URL}/${paymentId}/retry`, null, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    }
};

export default paymentService;
