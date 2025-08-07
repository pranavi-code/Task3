// ===== MAGICAL BOOKS LIBRARY JAVASCRIPT =====

class MagicalLibrary {
    constructor() {
        this.books = [];
        this.isLoading = false;
        this.editingBook = null;

        this.initializeElements();
        this.setupEventListeners();
        this.loadBooks();

        console.log('🪄 Magical Library initialized!');
    }

    // Initialize DOM elements
    initializeElements() {
        this.elements = {
            // Forms
            bookForm: document.getElementById('bookForm'),
            editForm: document.getElementById('editForm'),

            // Form inputs
            title: document.getElementById('title'),
            author: document.getElementById('author'),
            year: document.getElementById('year'),
            genre: document.getElementById('genre'),
            pages: document.getElementById('pages'),
            description: document.getElementById('description'),

            // Edit modal inputs
            editModal: document.getElementById('editModal'),
            editBookId: document.getElementById('editBookId'),
            editTitle: document.getElementById('editTitle'),
            editAuthor: document.getElementById('editAuthor'),
            editYear: document.getElementById('editYear'),
            editGenre: document.getElementById('editGenre'),
            editPages: document.getElementById('editPages'),
            editDescription: document.getElementById('editDescription'),

            // Display elements
            library: document.getElementById('library'),
            notifications: document.getElementById('notifications'),

            // Stats
            totalBooks: document.getElementById('totalBooks'),
            totalPages: document.getElementById('totalPages'),
            avgYear: document.getElementById('avgYear')
        };
    }

    // Setup event listeners
    setupEventListeners() {
        // Add book form
        this.elements.bookForm.addEventListener('submit', (e) => this.handleAddBook(e));

        // Edit book form  
        this.elements.editForm.addEventListener('submit', (e) => this.handleEditBook(e));

        // Library interactions
        this.elements.library.addEventListener('click', (e) => this.handleLibraryClick(e));

        // Modal close on outside click
        this.elements.editModal.addEventListener('click', (e) => {
            if (e.target === this.elements.editModal) {
                this.closeEditModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeEditModal();
            }
        });
    }

    // API Methods
    async apiCall(endpoint, options = {}) {
        try {
            const response = await fetch(`/api${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || 'API call failed');
            }

            return data;
        } catch (error) {
            this.showNotification(error.message, 'error');
            throw error;
        }
    }

    // Load all books
    async loadBooks() {
        try {
            this.setLoading(true);
            const response = await this.apiCall('/books');
            this.books = response.data || [];
            this.renderBooks();
            this.updateStats();
        } catch (error) {
            console.error('Failed to load books:', error);
            this.renderError('Failed to load books');
        } finally {
            this.setLoading(false);
        }
    }

    // Handle add book form submission
    async handleAddBook(e) {
        e.preventDefault();

        const formData = this.getFormData();

        if (!formData.title.trim() || !formData.author.trim()) {
            this.showNotification('Title and author are required!', 'error');
            return;
        }

        try {
            await this.apiCall('/books', {
                method: 'POST',
                body: JSON.stringify(formData)
            });

            this.showNotification('📚 Book added to your magical library!', 'success');
            this.clearForm();
            this.loadBooks();
            this.addSparkleEffect();

        } catch (error) {
            console.error('Failed to add book:', error);
        }
    }

    // Handle edit book
    async handleEditBook(e) {
        e.preventDefault();

        const bookId = this.elements.editBookId.value;
        const formData = this.getEditFormData();

        if (!formData.title.trim() || !formData.author.trim()) {
            this.showNotification('Title and author are required!', 'error');
            return;
        }

        try {
            await this.apiCall(`/books/${bookId}`, {
                method: 'PUT',
                body: JSON.stringify(formData)
            });

            this.showNotification('✨ Book updated successfully!', 'success');
            this.closeEditModal();
            this.loadBooks();

        } catch (error) {
            console.error('Failed to update book:', error);
        }
    }

    // Handle library interactions
    async handleLibraryClick(e) {
        const button = e.target.closest('button');
        if (!button) return;

        const bookCard = button.closest('.book-card');
        const bookId = bookCard?.dataset.bookId;

        if (!bookId) return;

        if (button.classList.contains('edit-btn')) {
            await this.openEditModal(bookId);
        } else if (button.classList.contains('delete-btn')) {
            await this.deleteBook(bookId, button);
        }
    }

    // Delete book
    async deleteBook(bookId, buttonElement) {
        const book = this.books.find(b => b.id == bookId);
        if (!book) return;

        // Confirmation with style
        const confirmDelete = confirm(`🗑️ Are you sure you want to remove "${book.title}" from your magical library?`);
        if (!confirmDelete) return;

        try {
            // Add deletion animation
            buttonElement.closest('.book-card').style.animation = 'fadeOut 0.5s ease-out forwards';

            await this.apiCall(`/books/${bookId}`, {
                method: 'DELETE'
            });

            this.showNotification('🗑️ Book removed from library', 'success');

            setTimeout(() => {
                this.loadBooks();
            }, 500);

        } catch (error) {
            console.error('Failed to delete book:', error);
            buttonElement.closest('.book-card').style.animation = '';
        }
    }

    // Open edit modal
    async openEditModal(bookId) {
        try {
            const response = await this.apiCall(`/books/${bookId}`);
            const book = response.data;

            // Populate edit form
            this.elements.editBookId.value = book.id;
            this.elements.editTitle.value = book.title || '';
            this.elements.editAuthor.value = book.author || '';
            this.elements.editYear.value = book.year || '';
            this.elements.editGenre.value = book.genre || '';
            this.elements.editPages.value = book.pages || '';
            this.elements.editDescription.value = book.description || '';

            // Show modal
            this.elements.editModal.classList.add('active');
            this.elements.editTitle.focus();

        } catch (error) {
            console.error('Failed to load book for editing:', error);
        }
    }

    // Close edit modal
    closeEditModal() {
        this.elements.editModal.classList.remove('active');
        this.editingBook = null;
    }

    // Render books
    renderBooks() {
        if (this.books.length === 0) {
            this.renderEmptyState();
            return;
        }

        const booksHTML = this.books.map(book => this.createBookCard(book)).join('');
        this.elements.library.innerHTML = booksHTML;

        // Add staggered animation
        const cards = this.elements.library.querySelectorAll('.book-card');
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });
    }

    // Create book card HTML
    createBookCard(book) {
        const bookEmojis = ['📖', '📚', '📕', '📗', '📘', '📙', '📔'];
        const randomEmoji = bookEmojis[Math.floor(Math.random() * bookEmojis.length)];

        return `
            <div class="book-card" data-book-id="${book.id}">
                <div class="book-emoji">${randomEmoji}</div>
                <h3 class="book-title">${this.escapeHtml(book.title)}</h3>
                <p class="book-author">by ${this.escapeHtml(book.author)}</p>

                ${this.createMetaTags(book)}

                ${book.description ? `<p class="book-description">${this.escapeHtml(book.description)}</p>` : ''}

                <div class="book-actions">
                    <button class="action-btn edit-btn">
                        <span>✏️</span> Edit
                    </button>
                    <button class="action-btn delete-btn">
                        <span>🗑️</span> Delete
                    </button>
                </div>
            </div>
        `;
    }

    // Create meta tags for book
    createMetaTags(book) {
        const tags = [];

        if (book.year) tags.push(`📅 ${book.year}`);
        if (book.genre) tags.push(`🏷️ ${book.genre}`);
        if (book.pages) tags.push(`📄 ${book.pages} pages`);

        if (tags.length === 0) return '';

        return `
            <div class="book-meta">
                ${tags.map(tag => `<span class="meta-tag">${this.escapeHtml(tag)}</span>`).join('')}
            </div>
        `;
    }

    // Render empty state
    renderEmptyState() {
        this.elements.library.innerHTML = `
            <div class="loading-spinner">
                <div class="book-loading">📚</div>
                <h3>Your magical library is empty</h3>
                <p>Add your first book above to get started! ✨</p>
            </div>
        `;
    }

    // Render error state
    renderError(message) {
        this.elements.library.innerHTML = `
            <div class="loading-spinner">
                <div class="book-loading">❌</div>
                <h3>Oops! Something went wrong</h3>
                <p>${message}</p>
                <button class="magic-button" onclick="window.location.reload()">
                    <span class="button-text">Try Again</span>
                    <span class="button-icon">🔄</span>
                </button>
            </div>
        `;
    }

    // Set loading state
    setLoading(isLoading) {
        this.isLoading = isLoading;

        if (isLoading) {
            this.elements.library.innerHTML = `
                <div class="loading-spinner">
                    <div class="book-loading">📚</div>
                    <p>Loading magical books...</p>
                </div>
            `;
        }
    }

    // Update statistics
    updateStats() {
        const totalBooks = this.books.length;
        const totalPages = this.books.reduce((sum, book) => sum + (book.pages || 0), 0);
        const yearsWithData = this.books.filter(book => book.year).map(book => book.year);
        const avgYear = yearsWithData.length > 0 
            ? Math.round(yearsWithData.reduce((sum, year) => sum + year, 0) / yearsWithData.length)
            : '-';

        // Animate number changes
        this.animateNumber(this.elements.totalBooks, totalBooks);
        this.animateNumber(this.elements.totalPages, totalPages);
        this.elements.avgYear.textContent = avgYear;
    }

    // Animate number changes
    animateNumber(element, targetNumber) {
        const currentNumber = parseInt(element.textContent) || 0;
        const increment = targetNumber > currentNumber ? 1 : -1;
        const duration = Math.abs(targetNumber - currentNumber) * 50;

        let current = currentNumber;
        const timer = setInterval(() => {
            current += increment;
            element.textContent = current;

            if (current === targetNumber) {
                clearInterval(timer);
            }
        }, duration / Math.abs(targetNumber - currentNumber) || 1);
    }

    // Get form data
    getFormData() {
        return {
            title: this.elements.title.value.trim(),
            author: this.elements.author.value.trim(),
            year: this.elements.year.value ? parseInt(this.elements.year.value) : null,
            genre: this.elements.genre.value.trim() || null,
            pages: this.elements.pages.value ? parseInt(this.elements.pages.value) : null,
            description: this.elements.description.value.trim() || null
        };
    }

    // Get edit form data
    getEditFormData() {
        return {
            title: this.elements.editTitle.value.trim(),
            author: this.elements.editAuthor.value.trim(),
            year: this.elements.editYear.value ? parseInt(this.elements.editYear.value) : null,
            genre: this.elements.editGenre.value.trim() || null,
            pages: this.elements.editPages.value ? parseInt(this.elements.editPages.value) : null,
            description: this.elements.editDescription.value.trim() || null
        };
    }

    // Clear form
    clearForm() {
        this.elements.bookForm.reset();

        // Add success animation to form
        this.elements.bookForm.style.animation = 'pulse 0.5s ease-in-out';
        setTimeout(() => {
            this.elements.bookForm.style.animation = '';
        }, 500);
    }

    // Show notification
    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        this.elements.notifications.appendChild(notification);

        // Auto remove after 4 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }

    // Add sparkle effect
    addSparkleEffect() {
        const sparkles = ['✨', '⭐', '🌟', '💫'];
        const container = document.body;

        for (let i = 0; i < 10; i++) {
            const sparkle = document.createElement('div');
            sparkle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
            sparkle.style.position = 'fixed';
            sparkle.style.left = Math.random() * 100 + 'vw';
            sparkle.style.top = Math.random() * 100 + 'vh';
            sparkle.style.fontSize = Math.random() * 20 + 20 + 'px';
            sparkle.style.pointerEvents = 'none';
            sparkle.style.zIndex = '9999';
            sparkle.style.animation = 'sparkle 2s ease-out forwards';

            container.appendChild(sparkle);

            setTimeout(() => {
                if (sparkle.parentNode) {
                    sparkle.parentNode.removeChild(sparkle);
                }
            }, 2000);
        }
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }
}

// Add sparkle animation CSS
const sparkleCSS = `
@keyframes sparkle {
    0% {
        opacity: 0;
        transform: scale(0) rotate(0deg);
    }
    50% {
        opacity: 1;
        transform: scale(1) rotate(180deg);
    }
    100% {
        opacity: 0;
        transform: scale(0) rotate(360deg);
    }
}

@keyframes fadeOut {
    to {
        opacity: 0;
        transform: scale(0.8);
    }
}

@keyframes slideOutRight {
    to {
        opacity: 0;
        transform: translateX(100%);
    }
}
`;

// Add CSS to head
const styleSheet = document.createElement('style');
styleSheet.textContent = sparkleCSS;
document.head.appendChild(styleSheet);

// Global functions for modal
window.closeEditModal = () => {
    if (window.library) {
        window.library.closeEditModal();
    }
};

// Initialize the magical library when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.library = new MagicalLibrary();

    // Add some console magic
    console.log('%c🪄 Welcome to the Magical Books Library! 🪄', 'font-size: 20px; color: #6366f1; font-weight: bold;');
    console.log('%cAvailable commands:', 'font-size: 14px; color: #ec4899; font-weight: bold;');
    console.log('📚 library.books - View all books');
    console.log('➕ library.loadBooks() - Refresh library');
    console.log('✨ library.addSparkleEffect() - Add some magic!');
});