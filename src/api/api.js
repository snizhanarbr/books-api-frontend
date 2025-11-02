import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const booksApi = {
  getAllBooks: (page = 0, size = 10) => {
    return api.get(`/books?page=${page}&size=${size}`);
  },

  getBook: (isbn) => {
    return api.get(`/books/${isbn}`);
  },

  createOrUpdateBook: (isbn, bookData) => {
    const completeBookData = {
      isbn: bookData.isbn,
      title: bookData.title,
      description: bookData.description || null,
      year: bookData.year || null,
      authorEntity: bookData.authorEntity ? {
        id: bookData.authorEntity.id,
        name: bookData.authorEntity.name,
        age: bookData.authorEntity.age,
      } : null,
    };
    return api.put(`/books/${isbn}`, completeBookData);
  },

  partialUpdateBook: (isbn, bookData) => {
    return api.patch(`/books/${isbn}`, bookData);
  },

  deleteBook: (isbn) => {
    return api.delete(`/books/${isbn}`);
  },

  searchBooks: (query, page = 0, size = 10) => {
    return api.get(`/books?page=${page}&size=${size}`).then(response => {
      if (!query) return response;
      
      const filteredContent = response.data.content.filter(book => {
        const titleMatch = book.title?.toLowerCase().includes(query.toLowerCase());
        const authorMatch = book.authorEntity?.name?.toLowerCase().includes(query.toLowerCase());
        return titleMatch || authorMatch;
      });

      return {
        ...response,
        data: {
          ...response.data,
          content: filteredContent,
          totalElements: filteredContent.length
        }
      };
    });
  },
};

export const authorsApi = {
  getAllAuthors: () => {
    return api.get('/authors');
  },

  getAuthor: (id) => {
    return api.get(`/authors/${id}`);
  },

  createAuthor: (authorData) => {
    return api.post('/authors', authorData);
  },

  updateAuthor: (id, authorData) => {
    return api.put(`/authors/${id}`, authorData);
  },

  deleteAuthor: (id) => {
    return api.delete(`/authors/${id}`);
  },
};

export const handleApiError = (error) => {
  console.log('API Error details:', error);
  
  if (error.response) {
    const status = error.response.status;
    let message = 'An error occurred';
    
    switch (status) {
      case 404:
        message = 'Book not found';
        break;
      case 500:
        message = 'Server error. Please try again later.';
        break;
      default:
        message = error.response.data?.message || `Error: ${status}`;
    }
    
    return {
      message,
      status: status,
    };
  } else if (error.request) {
    return {
      message: 'No response from server. Please check your connection.',
      status: 0,
    };
  } else {
    return {
      message: error.message || 'An unexpected error occurred',
      status: 0,
    };
  }
};

export default api;