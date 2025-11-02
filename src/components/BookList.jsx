import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  IconButton,
  Typography,
  Box,
  Alert,
  Snackbar,
  Button,
  Card,
  CardContent,
  CardActions,
  useMediaQuery,
  useTheme,
  Chip,
} from '@mui/material';
import { 
  Delete as DeleteIcon, 
  Edit as EditIcon, 
  Visibility as ViewIcon,
  Add as AddIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { booksApi, handleApiError } from '../api/api';
import LoadingSpinner from './LoadingSpinner';

function BookList() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchBooks();
  }, [page, rowsPerPage, searchQuery]);

  useEffect(() => {
    console.log('Books data from API:', books);
  }, [books]);

  const fetchBooks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = searchQuery 
        ? await booksApi.searchBooks(searchQuery, page, rowsPerPage)
        : await booksApi.getAllBooks(page, rowsPerPage);
      
      console.log('API Response:', response.data);
      setBooks(response.data.content);
      setTotalElements(response.data.totalElements);
    } catch (err) {
      const errorInfo = handleApiError(err);
      setError(errorInfo.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (isbn) => {
    if (!window.confirm('Are you sure you want to delete this book?')) {
      return;
    }

    try {
      await booksApi.deleteBook(isbn);
      setSnackbar({ open: true, message: 'Book deleted successfully', severity: 'success' });
      
      if (books.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        fetchBooks();
      }
    } catch (err) {
      const errorInfo = handleApiError(err);
      setSnackbar({ open: true, message: errorInfo.message, severity: 'error' });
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

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const MobileBookCard = ({ book }) => (
    <Card 
      sx={{ 
        mb: 2, 
        borderRadius: 2,
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        '&:hover': {
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          transform: 'translateY(-2px)',
          transition: 'all 0.3s ease',
        }
      }}
    >
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
          {book.title}
        </Typography>
        <Box sx={{ mb: 2 }}>
          <Chip 
            label={`ISBN: ${book.isbn}`} 
            size="small" 
            sx={{ mr: 1, mb: 1 }} 
            color="default"
            variant="outlined"
          />
          {book.year && (
            <Chip 
              label={`Year: ${book.year}`} 
              size="small" 
              sx={{ mb: 1 }} 
              color="secondary"
              variant="outlined"
            />
          )}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
          <strong>Author:</strong> {book.authorEntity?.name || 'Unknown'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          <strong>Author Age:</strong> {book.authorEntity?.age || '-'}
        </Typography>
      </CardContent>
      <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2 }}>
        <IconButton
          size="small"
          color="primary"
          onClick={() => navigate(`/books/${book.isbn}`)}
          sx={{ 
            bgcolor: 'primary.light',
            '&:hover': { bgcolor: 'primary.main', color: 'white' }
          }}
        >
          <ViewIcon fontSize="small" />
        </IconButton>
        <IconButton
          size="small"
          color="secondary"
          onClick={() => navigate(`/edit/${book.isbn}`)}
          sx={{ 
            bgcolor: 'secondary.light',
            '&:hover': { bgcolor: 'secondary.main', color: 'white' }
          }}
        >
          <EditIcon fontSize="small" />
        </IconButton>
        <IconButton
          size="small"
          color="error"
          onClick={() => handleDelete(book.isbn)}
          sx={{ 
            bgcolor: 'error.light',
            '&:hover': { bgcolor: 'error.main', color: 'white' }
          }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </CardActions>
    </Card>
  );

  if (loading && books.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <Container maxWidth={false} sx={{ mt: 1, mb: 1, px: { xs: 2, sm: 3, md: 4 } }}>
      <Box sx={{ 
        mb: 4, 
        display: 'flex', 
        flexDirection: isMobile ? 'column' : 'row',
        justifyContent: 'space-between', 
        alignItems: isMobile ? 'stretch' : 'center',
        gap: 2,
      }}>
        <Typography 
          variant={isMobile ? "h5" : "h4"} 
          component="h1" 
          sx={{ fontWeight: 700, color: 'primary.main' }}
        >
          📚 Books Library
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => navigate('/add')}
          fullWidth={isMobile}
          sx={{ 
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            py: 1.5,
            boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
          }}
        >
          Add New Book
        </Button>
      </Box>

      <Paper 
        elevation={0}
        sx={{ 
          p: 2, 
          mb: 3, 
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <TextField
          fullWidth
          label="Search by title or author"
          variant="outlined"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Start typing to search..."
          InputProps={{
            startAdornment: <SearchIcon sx={{ color: 'action.active', mr: 1 }} />,
          }}
        />
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {isMobile ? (
        <Box>
          {books.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography variant="body1" color="textSecondary">
                No books found. {searchQuery && 'Try a different search term.'}
              </Typography>
            </Paper>
          ) : (
            books.map((book) => <MobileBookCard key={book.isbn} book={book} />)
          )}
        </Box>
      ) : (
        <TableContainer 
          component={Paper} 
          sx={{ 
            borderRadius: 2,
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          }}
        >
          <Table>
            <TableHead sx={{ bgcolor: 'grey.50' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>ISBN</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Title</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Author</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Year</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {books.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <Typography variant="body1" color="textSecondary">
                      No books found. {searchQuery && 'Try a different search term.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                books.map((book) => (
                  <TableRow 
                    key={book.isbn} 
                    hover
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell>
                      <Chip label={book.isbn} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{book.title}</TableCell>
                    <TableCell>{book.authorEntity?.name || 'Unknown'}</TableCell>
                    <TableCell>
                      {book.year ? (
                        <Chip label={book.year} size="small" color="secondary" variant="outlined" />
                      ) : '-'}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => navigate(`/books/${book.isbn}`)}
                        title="View Details"
                      >
                        <ViewIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="secondary"
                        onClick={() => navigate(`/edit/${book.isbn}`)}
                        title="Edit"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(book.isbn)}
                        title="Delete"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={totalElements}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
          />
        </TableContainer>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default BookList;