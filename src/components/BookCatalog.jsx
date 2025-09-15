import React, { useState, useEffect } from 'react';
import BookCard from './BookCard';
import './BookCatalog.css';

const BookCatalog = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  useEffect(() => {
    const loadBooks = async () => {
      try {
        setLoading(true);
        
        const response = await fetch("https://api.itbook.store/1.0/new");
        const data = await response.json();
        
        console.log('API Response:', JSON.stringify(data)); // helps me know how to call the api data
        
        // only need two books for now - can manipulate the slice data of the variable to increase the books - hopefully
        let booksW = data.books.slice(0, 2);
        
        
        const books = await Promise.all(
          booksW.map(async (bookData, index) => {
            try {
              // fetches the info from the api
              const detailResponse = await fetch(`https://api.itbook.store/1.0/books/${bookData.isbn13}`);
              const detailData = await detailResponse.json();
              
              return {
                id: bookData.isbn13 || bookData.isbn || `book-${index}`,
                title: bookData.title,
                subtitle: bookData.subtitle || '',
                authors: detailData.authors || 'Unknown Author',
                publisher: detailData.publisher || 'Unknown Publisher',
                coverImage: bookData.image,
                price: bookData.price,
                isbn: bookData.isbn13 || bookData.isbn,
                publishedDate: detailData.year,
                description: detailData.desc,
                url: bookData.url
              };
            } catch (detailError) {
              console.log('Error fetching book details:', detailError);
              // displays if the api fails for whatever reason
              return {
                id: bookData.isbn13 || bookData.isbn || `book-${index}`,
                title: bookData.title,
                subtitle: bookData.subtitle || '',
                authors: 'Author not available',
                publisher: 'Publisher not available',
                coverImage: bookData.image,
                price: bookData.price,
                isbn: bookData.isbn13 || bookData.isbn,
                publishedDate: 'Unknown',
                description: 'Description not available',
                url: bookData.url
              };
            }
          })
        );
        
        setBooks(books);
      } catch (err) {
        setError('Failed to load books: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    loadBooks();
  }, []);

  const handleLearnMore = (book) => {
    console.log('Learn more about:', book.title);
    
    
    if (book.url) {
      window.open(book.url, '_blank', 'noopener,noreferrer');
    } else {
   
      alert(`Learn more about "${book.title}" by ${book.authors}\n\nDescription: ${book.description}`);
    }
  };

  if (loading) {
    return (
      <div className="book-catalog">
        <div className="catalog-header">
          <h1>Book Catalog</h1>
        </div>
        <div className="loading">Loading books...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="book-catalog">
        <div className="catalog-header">
          <h1>Book Catalog</h1>
        </div>
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="book-catalog">
      <div className="catalog-header">
        <h1>Book Catalog</h1>
      </div>
      
      <div className="books-grid">
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            onLearnMore={handleLearnMore}
          />
        ))}
        
        {/* placeholder card for additional content- this should work with the slice comment above in the future */}
        <div className="placeholder-card">
          <div className="placeholder-content">
            <button className='placeholder-button' onClick={() => alert('Coming Soon!')}>New</button>
          </div>
        </div>
      </div>
      
      <div className="catalog-footer">
        <p className='footer-text'>Diego Breakfast</p>
      </div>
    </div>
  );
};

export default BookCatalog;
