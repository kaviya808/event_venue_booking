import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';
import theme from './theme';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Bookings from './pages/Bookings';
import CreateBooking from './pages/CreateBooking';
import Venues from './pages/Venues';
import Notifications from './pages/Notifications';
import Users from './pages/Users';
import Profile from './pages/Profile';

// Layout component for authenticated pages
const Layout = ({ children }) => {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <Box sx={{ display: 'flex', flex: 1 }}>
                <Sidebar />
                <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '240px', mt: '64px' }}>
                    {children}
                </Box>
            </Box>
        </Box>
    );
};

// Main App component
function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <AuthProvider>
                <Router>
                    <Routes>
                        {/* Public routes */}
                        <Route path="/login" element={<Login />} />

                        {/* Protected routes */}
                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Dashboard />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/bookings"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Bookings />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/bookings/new"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <CreateBooking />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/venues"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Venues />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/venues/new"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Venues /> {/* Using Venues list as placeholder for now, or create CreateVenue later */}
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/notifications"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Notifications />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/users"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Users />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/profile"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Profile />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        {/* Default redirect */}
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
