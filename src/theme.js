import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1976d2',
            light: '#4791db',
            dark: '#115293',
            contrastText: '#ffffff',
        },
        secondary: {
            main: '#dc004e',
            light: '#e33371',
            dark: '#9a0036',
            contrastText: '#ffffff',
        },
        success: {
            main: '#2e7d32',
            light: '#60ad5e',
            dark: '#005005',
        },
        error: {
            main: '#d32f2f',
            light: '#ef5350',
            dark: '#c62828',
        },
        warning: {
            main: '#ed6c02',
            light: '#ff9800',
            dark: '#e65100',
        },
        info: {
            main: '#0288d1',
            light: '#03a9f4',
            dark: '#01579b',
        },
        background: {
            default: '#fafafa',
            paper: '#ffffff',
        },
        text: {
            primary: '#212121',
            secondary: '#757575',
            disabled: '#bdbdbd',
        },
    },
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontSize: '2.5rem',
            fontWeight: 500,
            lineHeight: 1.2,
        },
        h2: {
            fontSize: '2rem',
            fontWeight: 500,
            lineHeight: 1.3,
        },
        h3: {
            fontSize: '1.75rem',
            fontWeight: 500,
            lineHeight: 1.4,
        },
        h4: {
            fontSize: '1.5rem',
            fontWeight: 500,
            lineHeight: 1.4,
        },
        h5: {
            fontSize: '1.25rem',
            fontWeight: 500,
            lineHeight: 1.5,
        },
        h6: {
            fontSize: '1rem',
            fontWeight: 500,
            lineHeight: 1.6,
        },
        body1: {
            fontSize: '1rem',
            lineHeight: 1.5,
        },
        body2: {
            fontSize: '0.875rem',
            lineHeight: 1.43,
        },
        button: {
            textTransform: 'none',
            fontWeight: 500,
        },
    },
    shape: {
        borderRadius: 8,
    },
    shadows: [
        'none',
        '0 2px 4px rgba(0,0,0,0.1)',
        '0 4px 6px rgba(0,0,0,0.1)',
        '0 6px 12px rgba(0,0,0,0.15)',
        '0 8px 16px rgba(0,0,0,0.2)',
        '0 10px 20px rgba(0,0,0,0.2)',
        '0 12px 24px rgba(0,0,0,0.25)',
        '0 14px 28px rgba(0,0,0,0.25)',
        '0 16px 32px rgba(0,0,0,0.3)',
        '0 18px 36px rgba(0,0,0,0.3)',
        '0 20px 40px rgba(0,0,0,0.35)',
        '0 22px 44px rgba(0,0,0,0.35)',
        '0 24px 48px rgba(0,0,0,0.4)',
        '0 26px 52px rgba(0,0,0,0.4)',
        '0 28px 56px rgba(0,0,0,0.45)',
        '0 30px 60px rgba(0,0,0,0.45)',
        '0 32px 64px rgba(0,0,0,0.5)',
        '0 34px 68px rgba(0,0,0,0.5)',
        '0 36px 72px rgba(0,0,0,0.55)',
        '0 38px 76px rgba(0,0,0,0.55)',
        '0 40px 80px rgba(0,0,0,0.6)',
        '0 42px 84px rgba(0,0,0,0.6)',
        '0 44px 88px rgba(0,0,0,0.65)',
        '0 46px 92px rgba(0,0,0,0.65)',
        '0 48px 96px rgba(0,0,0,0.7)',
    ],
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    padding: '8px 16px',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                },
                contained: {
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    '&:hover': {
                        boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                },
                elevation1: {
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                    },
                },
            },
        },
    },
});

export default theme;
