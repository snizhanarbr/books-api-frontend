import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Alert,
  Grid,
  Chip,
  Card,
  CardContent,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { 
  ArrowBack as ArrowBackIcon, 
  Edit as EditIcon,
  Person as PersonIcon,
  Book as BookIcon,
  CalendarToday as CalendarIcon,
  Description as DescriptionIcon,
} from '@mui/icons-material';
import { booksApi, handleApiError } from '../api/api';
import LoadingSpinner from './LoadingSpinner';

function BookDetails() {
  const { isbn } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBook();
  }, [isbn]);

  const fetchBook = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await booksApi.getBook(isbn);
      setBook(response.data);
    } catch (err) {
      const errorInfo = handleApiError(err);
      setError(errorInfo.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
        >
          Back to List
        </Button>
      </Container>
    );
  }

  if (!book) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="info" sx={{ borderRadius: 2 }}>Book not found</Alert>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
          sx={{ mt: 2 }}
        >
          Back to List
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth={false} sx={{ mt: 1, mb: 1, px: { xs: 2, sm: 3, md: 4 } }}>
      <Box sx={{ 
        mb: 3, 
        display: 'flex', 
        flexDirection: isMobile ? 'column' : 'row',
        gap: 2,
        justifyContent: 'space-between',
      }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
          fullWidth={isMobile}
          sx={{ borderRadius: 2 }}
        >
          Back to List
        </Button>
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => navigate(`/edit/${book.isbn}`)}
          fullWidth={isMobile}
          sx={{ borderRadius: 2 }}
        >
          Edit Book
        </Button>
      </Box>

      <Paper 
        elevation={0}
        sx={{ 
          p: 4, 
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          mb: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <BookIcon sx={{ fontSize: 40, mr: 2 }} />
          <Typography variant={isMobile ? "h5" : "h4"} component="h1" sx={{ fontWeight: 700 }}>
            {book.title}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <Chip 
            label={`ISBN: ${book.isbn}`} 
            sx={{ 
              bgcolor: 'rgba(255,255,255,0.2)', 
              color: 'white',
              fontWeight: 600,
            }} 
          />
          {book.year && (
            <Chip 
              icon={<CalendarIcon sx={{ color: 'white !important' }} />}
              label={`Year: ${book.year}`} 
              sx={{ 
                bgcolor: 'rgba(255,255,255,0.2)', 
                color: 'white',
                fontWeight: 600,
              }} 
            />
          )}
        </Box>
      </Paper>

      {book.description && (
        <Card 
          elevation={0}
          sx={{ 
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            mb: 3,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <DescriptionIcon sx={{ fontSize: 32, mr: 1.5, color: 'primary.main' }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Description
              </Typography>
            </Box>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
              {book.description}
            </Typography>
          </CardContent>
        </Card>
      )}

      {book.authorEntity ? (
        <Card 
          elevation={0}
          sx={{ 
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <PersonIcon sx={{ fontSize: 32, mr: 1.5, color: 'primary.main' }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Author Information
              </Typography>
            </Box>
            
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              flexDirection: isMobile ? 'column' : 'row',
              gap: isMobile ? 3 : 0,
              width: '100%'
            }}>
              <Box sx={{ 
                flex: 1, 
                textAlign: isMobile ? 'left' : 'center',
                px: 2
              }}>
                <Typography variant="caption" color="textSecondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>
                  ID
                </Typography>
                <Typography variant="h6" sx={{ mt: 0.5, fontWeight: 500 }}>
                  {book.authorEntity.id}
                </Typography>
              </Box>

              <Box sx={{ 
                flex: 1, 
                textAlign: isMobile ? 'left' : 'center',
                px: 2
              }}>
                <Typography variant="caption" color="textSecondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>
                  Name
                </Typography>
                <Typography variant="h6" sx={{ mt: 0.5, fontWeight: 500 }}>
                  {book.authorEntity.name}
                </Typography>
              </Box>

              <Box sx={{ 
                flex: 1, 
                textAlign: isMobile ? 'left' : 'center',
                px: 2
              }}>
                <Typography variant="caption" color="textSecondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>
                  Age
                </Typography>
                <Typography variant="h6" sx={{ mt: 0.5, fontWeight: 500 }}>
                  {book.authorEntity.age} years
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          No author information available
        </Alert>
      )}
    </Container>
  );
}

export default BookDetails;