import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Container, CssBaseline, Box, IconButton } from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { MenuBook as MenuBookIcon } from '@mui/icons-material';
import BookList from './components/BookList';
import BookDetails from './components/BookDetails';
import BookForm from './components/BookForm';

const theme = createTheme({
  palette: {
    primary: {
      main: '#667eea',
      light: '#a0aef7',
      dark: '#4c63d2',
    },
    secondary: {
      main: '#f093fb',
      light: '#f5b5ff',
      dark: '#c961e8',
    },
    background: {
      default: '#f8f9fa',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        },
      },
    },
    MuiContainer: {
      styleOverrides: {
        root: {
          maxWidth: '100% !important',  // Force full width
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <AppBar 
            position="sticky" 
            elevation={0}
            sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderBottom: '4px solid',
              borderImage: 'linear-gradient(90deg, #f093fb 0%, #f5576c 100%) 1',
            }}
          >
            <Toolbar>
              <IconButton
                size="large"
                edge="start"
                color="inherit"
                sx={{ mr: 2 }}
              >
                <MenuBookIcon />
              </IconButton>
              <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
                📚 Books Management System
              </Typography>
            </Toolbar>
          </AppBar>

          <Box component="main" sx={{ flexGrow: 1, width: '100%', px: { xs: 2, sm: 3, md: 4 }, py: 3 }}>
            <Routes>
              <Route path="/" element={<BookList />} />
              <Route path="/books/:isbn" element={<BookDetails />} />
              <Route path="/add" element={<BookForm />} />
              <Route path="/edit/:isbn" element={<BookForm />} />
            </Routes>
          </Box>

          <Box 
            component="footer" 
            sx={{ 
              py: 3, 
              px: 2, 
              mt: 'auto',
              bgcolor: 'grey.100',
              textAlign: 'center',
            }}
          >
            <Typography variant="body2" color="text.secondary">
              © 2025 Books Management System
            </Typography>
          </Box>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;