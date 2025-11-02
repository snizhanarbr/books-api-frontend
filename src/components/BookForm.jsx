import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Grid,
  Autocomplete,
  Collapse,
  useMediaQuery,
  useTheme,
  Divider,
} from '@mui/material';
import { 
  ArrowBack as ArrowBackIcon, 
  Save as SaveIcon,
  PersonAdd as PersonAddIcon,
} from '@mui/icons-material';
import { booksApi, authorsApi, handleApiError } from '../api/api';
import LoadingSpinner from './LoadingSpinner';

function BookForm() {
  const { isbn } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isEditMode = Boolean(isbn);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [authors, setAuthors] = useState([]);
  const [formData, setFormData] = useState({
    isbn: '',
    title: '',
    description: '',
    year: '',
    authorEntity: null,
  });
  const [newAuthor, setNewAuthor] = useState({
    name: '',
    age: '',
  });
  const [isCreatingNewAuthor, setIsCreatingNewAuthor] = useState(false);

  useEffect(() => {
    fetchAuthors();
    if (isEditMode) {
      fetchBook();
    }
  }, [isbn]);

  const fetchAuthors = async () => {
    try {
      const response = await authorsApi.getAllAuthors();
      setAuthors(response.data);
    } catch (err) {
      console.error('Failed to fetch authors:', err);
    }
  };

  const fetchBook = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await booksApi.getBook(isbn);
      setFormData({
        isbn: response.data.isbn,
        title: response.data.title,
        description: response.data.description || '',
        year: response.data.year || '',
        authorEntity: response.data.authorEntity,
      });
    } catch (err) {
      const errorInfo = handleApiError(err);
      setError(errorInfo.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleAuthorChange = (event, newValue) => {
    setFormData({
      ...formData,
      authorEntity: newValue,
    });
  };

  const handleNewAuthorChange = (e) => {
    const { name, value } = e.target;
    setNewAuthor({
      ...newAuthor,
      [name]: value,
    });
  };

  const handleCreateNewAuthor = async () => {
    if (!newAuthor.name || !newAuthor.age) {
      setError('Please fill in all author fields');
      return;
    }

    try {
      const response = await authorsApi.createAuthor({
        name: newAuthor.name,
        age: parseInt(newAuthor.age),
      });
      
      setAuthors([...authors, response.data]);
      setFormData({
        ...formData,
        authorEntity: response.data,
      });
      setNewAuthor({ name: '', age: '' });
      setIsCreatingNewAuthor(false);
      setError(null);
    } catch (err) {
      const errorInfo = handleApiError(err);
      setError(errorInfo.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.isbn || !formData.title) {
      setError('ISBN and Title are required');
      return;
    }

    if (!formData.authorEntity) {
      setError('Please select or create an author');
      return;
    }

    setLoading(true);

    try {
      const bookData = {
        isbn: formData.isbn,
        title: formData.title,
        description: formData.description,
        year: formData.year,
        authorEntity: {
          id: formData.authorEntity.id,
          name: formData.authorEntity.name,
          age: formData.authorEntity.age,
        },
      };

      await booksApi.createOrUpdateBook(formData.isbn, bookData);
      navigate('/');
    } catch (err) {
      const errorInfo = handleApiError(err);
      setError(errorInfo.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) {
    return <LoadingSpinner />;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 1, mb: 1, px: { xs: 2, sm: 3 } }}>
      <Box sx={{ mb: 3 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
          sx={{ borderRadius: 2 }}
        >
          Back to List
        </Button>
      </Box>

      <Paper 
        elevation={0}
        sx={{ 
          p: { xs: 1, sm: 3, md: 4 },
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom 
          sx={{ 
            fontWeight: 700, 
            color: 'primary.main', 
            mb: 2,
            textAlign: 'center'
          }}
        >
          {isEditMode ? '✏️ Edit Book' : '➕ Add New Book'}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 1 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} lg={8}>
              <Paper 
                elevation={0}
                sx={{ 
                  p: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  height: '100%'
                }}
              >
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'primary.main' }}>
                  Book Information
                </Typography>
                
                <Grid container spacing={15}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="ISBN *"
                      name="isbn"
                      value={formData.isbn}
                      onChange={handleInputChange}
                      required
                      disabled={isEditMode}
                      helperText={isEditMode ? 'ISBN cannot be changed' : 'Enter the book ISBN'}
                      variant="outlined"
                      size="small"
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Book Title *"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      variant="outlined"
                      placeholder="Enter the book title"
                      size="small"
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Publication Year"
                      name="year"
                      value={formData.year}
                      onChange={handleInputChange}
                      variant="outlined"
                      placeholder="e.g., 2024"
                      helperText="Optional"
                      size="small"
                    />
                  </Grid>

                  <Grid item xs={12}> 
                    <TextField
                      fullWidth
                      label="Description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      multiline
                      rows={3}
                      variant="outlined"
                      placeholder="Enter book description..."
                      helperText="Optional: Add a brief description of the book"
                      size="small"
                    />
                  </Grid>
                </Grid>
              </Paper>
            </Grid>

            <Grid item xs={12} lg={4}>
              <Paper 
                elevation={0}
                sx={{ 
                  p: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  bgcolor: 'grey.50',
                  height: '100%'
                }}
              >
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'primary.main' }}>
                  Author Information
                </Typography>

                <Box sx={{ mb: 2 }}>
                  <Autocomplete
                    fullWidth
                    options={authors}
                    getOptionLabel={(option) => `${option.name} (Age: ${option.age})`}
                    value={formData.authorEntity}
                    onChange={handleAuthorChange}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Select Author *"
                        required={!isCreatingNewAuthor}
                        placeholder="Choose an existing author"
                        size="small"
                      />
                    )}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                  />
                </Box>

                <Button
                  variant={isCreatingNewAuthor ? "contained" : "outlined"}
                  startIcon={<PersonAddIcon />}
                  onClick={() => setIsCreatingNewAuthor(!isCreatingNewAuthor)}
                  fullWidth
                  sx={{ 
                    borderRadius: 1,
                    mb: 2,
                    textTransform: 'none'
                  }}
                  size="small"
                >
                  {isCreatingNewAuthor ? 'Cancel' : 'Create New Author'}
                </Button>

                <Collapse in={isCreatingNewAuthor}>
                  <Box sx={{ mt: 2, p: 2, bgcolor: 'white', borderRadius: 1 }}>
                    <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                      New Author Details
                    </Typography>
                    <Grid container spacing={1}>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Author Name *"
                          name="name"
                          value={newAuthor.name}
                          onChange={handleNewAuthorChange}
                          placeholder="Enter author name"
                          size="small"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Age *"
                          name="age"
                          type="number"
                          value={newAuthor.age}
                          onChange={handleNewAuthorChange}
                          placeholder="Age"
                          inputProps={{ min: 1, max: 150 }}
                          size="small"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Button
                          variant="contained"
                          color="secondary"
                          onClick={handleCreateNewAuthor}
                          fullWidth
                          sx={{ borderRadius: 1, mt: 1 }}
                          size="small"
                        >
                          Save New Author
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </Collapse>
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 6 }} />
              <Box sx={{ 
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row', 
                gap: 10,
                justifyContent: 'flex-end',
                alignItems: 'center',
                mr : 5
              }}>
                <Button
                variant="outlined"
                onClick={() => navigate('/')}
                fullWidth={isMobile}
                sx={{ 
                  borderRadius: 2,
                  minWidth: 250,
                  maxWidth: 400
                  }}
                >
                  Cancel
                </Button>
                <Button
                type="submit"
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={loading}
                fullWidth={isMobile}
                sx={{ 
                  borderRadius: 2, 
                  minWidth: 250,
                  maxWidth: 400,
                  boxShadow: 2,
                }}
                >
                  {loading ? 'Saving...' : (isEditMode ? 'Update Book' : 'Create Book')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
}

export default BookForm;