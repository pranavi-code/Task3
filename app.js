// Global state
let books = [
    {
        id: 1,
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        year: 1925,
        genre: "Fiction", 
        pages: 180,
        description: "A classic American novel about the Jazz Age"
    },
    {
        id: 2,
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        year: 1960,
        genre: "Fiction",
        pages: 376,
        description: "A story of racial injustice and childhood innocence"
    },
    {
        id: 3,
        title: "1984", 
        author: "George Orwell",
        year: 1949,
        genre: "Dystopian",
        pages: 328,
        description: "A dystopian novel about totalitarianism"
    }
];

let nextId = 4;
let editingBookId = null;
let deletingBookId = null;

// Book emojis for random selection
const bookEmojis = ['📚', '📖', '📘', '📙', '📗', '📕', '📓', '📔', '📒', '📑'];

// DOM Elements
let booksGrid, addBookForm, editModal, deleteModal, editBookForm, toastContainer, sparklesContainer;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing app...');
    
    // Get DOM elements
    booksGrid = document.getElementById('books-grid');
    addBookForm = document.getElementById('add-book-form');
    editModal = document.getElementById('edit-modal');
    deleteModal = document.getElementById('delete-modal');
    editBookForm = document.getElementById('edit-book-form');
    toastContainer = document.getElementById('toast-container');
    sparklesContainer = document.getElementById('sparkles');
    
    renderBooks();
    updateStats();
    setupEventListeners();
    
    // Add some initial sparkles
    setTimeout(createSparkles, 500);
});

// Event listeners setup
function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Add book form
    if (addBookForm) {
        addBookForm.addEventListener('submit', handleAddBook);
    }
    
    // Edit modal events
    const closeModal = document.getElementById('close-modal');
    const cancelEdit = document.getElementById('cancel-edit');
    if (closeModal) closeModal.addEventListener('click', closeEditModal);
    if (cancelEdit) cancelEdit.addEventListener('click', closeEditModal);
    if (editBookForm) editBookForm.addEventListener('submit', handleEditBook);
    
    // Delete modal events
    const closeDeleteModal = document.getElementById('close-delete-modal');
    const cancelDelete = document.getElementById('cancel-delete');
    const confirmDelete = document.getElementById('confirm-delete');
    if (closeDeleteModal) closeDeleteModal.addEventListener('click', closeDeleteModal);
    if (cancelDelete) cancelDelete.addEventListener('click', closeDeleteModal);
    if (confirmDelete) confirmDelete.addEventListener('click', handleDeleteBook);
    
    // Modal backdrop clicks
    if (editModal) {
        editModal.addEventListener('click', function(e) {
            if (e.target === editModal) closeEditModal();
        });
    }
    
    if (deleteModal) {
        deleteModal.addEventListener('click', function(e) {
            if (e.target === deleteModal) closeDeleteModal();
        });
    }
    
    // Event delegation for book cards
    if (booksGrid) {
        booksGrid.addEventListener('click', handleBookCardClick);
    }
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (editModal && !editModal.classList.contains('hidden')) {
                closeEditModal();
            }
            if (deleteModal && !deleteModal.classList.contains('hidden')) {
                closeDeleteModal();
            }
        }
    });
}

// Handle clicks on book cards
function handleBookCardClick(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const target = e.target;
    
    // Check if edit button was clicked
    if (target.classList.contains('btn-edit')) {
        const bookId = parseInt(target.getAttribute('data-book-id'));
        console.log('Edit button clicked for book:', bookId);
        openEditModal(bookId);
        return;
    }
    
    // Check if delete button was clicked
    if (target.classList.contains('btn-delete')) {
        const bookId = parseInt(target.getAttribute('data-book-id'));
        console.log('Delete button clicked for book:', bookId);
        openDeleteModal(bookId);
        return;
    }
}

// Render books in the grid
function renderBooks() {
    console.log('Rendering books...', books.length);
    
    if (!booksGrid) {
        console.error('Books grid element not found');
        return;
    }
    
    if (books.length === 0) {
        booksGrid.innerHTML = '<p style="text-align: center; color: rgba(255, 255, 255, 0.7); grid-column: 1 / -1;">No books in your magical library yet. Add your first book! ✨</p>';
        return;
    }
    
    booksGrid.innerHTML = books.map(book => {
        const randomEmoji = bookEmojis[Math.floor(Math.random() * bookEmojis.length)];
        return `
            <div class="book-card" data-book-id="${book.id}">
                <div class="book-emoji-corner">${randomEmoji}</div>
                <h3 class="book-title">${escapeHtml(book.title)}</h3>
                <p class="book-author">by ${escapeHtml(book.author)}</p>
                <div class="book-meta">
                    ${book.year ? `<span class="meta-tag">📅 ${book.year}</span>` : ''}
                    ${book.genre ? `<span class="meta-tag">🏷️ ${escapeHtml(book.genre)}</span>` : ''}
                    ${book.pages ? `<span class="meta-tag">📄 ${book.pages} pages</span>` : ''}
                </div>
                ${book.description ? `<p class="book-description">${escapeHtml(book.description)}</p>` : ''}
                <div class="book-actions">
                    <button class="btn-edit" data-book-id="${book.id}" type="button">✏️ Edit</button>
                    <button class="btn-delete" data-book-id="${book.id}" type="button">🗑️ Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Open edit modal
function openEditModal(bookId) {
    console.log('Opening edit modal for book ID:', bookId);
    const book = books.find(b => b.id === bookId);
    if (!book) {
        console.error('Book not found:', bookId);
        return;
    }
    
    editingBookId = bookId;
    
    // Populate edit form
    document.getElementById('edit-book-id').value = book.id;
    document.getElementById('edit-title').value = book.title || '';
    document.getElementById('edit-author').value = book.author || '';
    document.getElementById('edit-year').value = book.year || '';
    document.getElementById('edit-genre').value = book.genre || '';
    document.getElementById('edit-pages').value = book.pages || '';
    document.getElementById('edit-description').value = book.description || '';
    
    // Show modal
    if (editModal) {
        editModal.classList.remove('hidden');
        setTimeout(() => {
            const titleInput = document.getElementById('edit-title');
            if (titleInput) titleInput.focus();
        }, 100);
    }
}

// Open delete modal
function openDeleteModal(bookId) {
    console.log('Opening delete modal for book ID:', bookId);
    const book = books.find(b => b.id === bookId);
    if (!book) {
        console.error('Book not found:', bookId);
        return;
    }
    
    deletingBookId = bookId;
    const deleteBookTitle = document.getElementById('delete-book-title');
    if (deleteBookTitle) {
        deleteBookTitle.textContent = book.title;
    }
    
    if (deleteModal) {
        deleteModal.classList.remove('hidden');
    }
}

// Handle add book
function handleAddBook(e) {
    e.preventDefault();
    console.log('Adding new book...');
    
    const formData = new FormData(addBookForm);
    const title = formData.get('title')?.trim() || '';
    const author = formData.get('author')?.trim() || '';
    const year = formData.get('year');
    const genre = formData.get('genre')?.trim() || '';
    const pages = formData.get('pages');
    const description = formData.get('description')?.trim() || '';
    
    // Validation
    if (!title || !author) {
        showToast('Please fill in the required fields (Title and Author)', 'error');
        return;
    }
    
    const bookData = {
        id: nextId++,
        title: title,
        author: author,
        year: year ? parseInt(year) : null,
        genre: genre || null,
        pages: pages ? parseInt(pages) : null,
        description: description || null
    };
    
    console.log('Adding book:', bookData);
    books.push(bookData);
    
    renderBooks();
    updateStats();
    addBookForm.reset();
    showToast(`"${bookData.title}" has been added to your magical library! ✨`, 'success');
    createSparkles();
}

// Handle edit book
function handleEditBook(e) {
    e.preventDefault();
    console.log('Editing book...', editingBookId);
    
    const formData = new FormData(editBookForm);
    const title = formData.get('title')?.trim() || '';
    const author = formData.get('author')?.trim() || '';
    
    // Validation
    if (!title || !author) {
        showToast('Please fill in the required fields (Title and Author)', 'error');
        return;
    }
    
    const updatedBook = {
        id: editingBookId,
        title: title,
        author: author,
        year: formData.get('year') ? parseInt(formData.get('year')) : null,
        genre: formData.get('genre')?.trim() || null,
        pages: formData.get('pages') ? parseInt(formData.get('pages')) : null,
        description: formData.get('description')?.trim() || null
    };
    
    const bookIndex = books.findIndex(b => b.id === editingBookId);
    if (bookIndex !== -1) {
        books[bookIndex] = updatedBook;
        renderBooks();
        updateStats();
        closeEditModal();
        showToast(`"${updatedBook.title}" has been updated! ✨`, 'success');
    }
}

// Handle delete book
function handleDeleteBook(e) {
    if (e) {
        e.preventDefault();
    }
    console.log('Deleting book...', deletingBookId);
    
    const bookIndex = books.findIndex(b => b.id === deletingBookId);
    if (bookIndex !== -1) {
        const deletedBook = books[bookIndex];
        books.splice(bookIndex, 1);
        renderBooks();
        updateStats();
        closeDeleteModal();
        showToast(`"${deletedBook.title}" has been removed from your library.`, 'info');
    }
}

// Close edit modal
function closeEditModal() {
    console.log('Closing edit modal');
    if (editModal) {
        editModal.classList.add('hidden');
    }
    editingBookId = null;
    if (editBookForm) {
        editBookForm.reset();
    }
}

// Close delete modal
function closeDeleteModal() {
    console.log('Closing delete modal');
    if (deleteModal) {
        deleteModal.classList.add('hidden');
    }
    deletingBookId = null;
}

// Update statistics
function updateStats() {
    console.log('Updating stats for', books.length, 'books');
    const totalBooks = books.length;
    const totalPages = books.reduce((sum, book) => sum + (book.pages || 0), 0);
    const booksWithYears = books.filter(book => book.year);
    const avgYear = booksWithYears.length > 0 
        ? Math.round(booksWithYears.reduce((sum, book) => sum + book.year, 0) / booksWithYears.length)
        : 0;
    
    const totalBooksEl = document.getElementById('total-books');
    const totalPagesEl = document.getElementById('total-pages');
    const avgYearEl = document.getElementById('avg-year');
    
    if (totalBooksEl) totalBooksEl.textContent = totalBooks;
    if (totalPagesEl) totalPagesEl.textContent = totalPages.toLocaleString();
    if (avgYearEl) avgYearEl.textContent = avgYear || 'N/A';
    
    console.log('Stats updated:', { totalBooks, totalPages, avgYear });
}

// Show toast notification
function showToast(message, type = 'info') {
    console.log('Showing toast:', message, type);
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    // Show toast
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    // Remove toast after 4 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 4000);
}

// Create sparkle effects
function createSparkles() {
    console.log('Creating sparkles...');
    if (!sparklesContainer) return;
    
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle';
            sparkle.style.left = Math.random() * window.innerWidth + 'px';
            sparkle.style.top = Math.random() * window.innerHeight + 'px';
            sparkle.style.animationDelay = Math.random() * 0.5 + 's';
            
            sparklesContainer.appendChild(sparkle);
            
            // Remove sparkle after animation
            setTimeout(() => {
                if (sparkle.parentNode) {
                    sparkle.parentNode.removeChild(sparkle);
                }
            }, 1000);
        }, i * 50);
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Periodic sparkles
setInterval(() => {
    if (Math.random() < 0.3) { // 30% chance every 5 seconds
        createSparkles();
    }
}, 5000);