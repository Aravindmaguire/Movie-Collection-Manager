/**
 * ==========================================================================
 * SCRIPT.JS - The Frontend Logic
 * ==========================================================================
 */

const API_URL = '/api/movies';

// Auth Setup
const token = localStorage.getItem('token');
const username = localStorage.getItem('username');

if (!token) {
    window.location.href = 'login.html';
}

// DOM Elements
const moviesGrid = document.getElementById('movies-grid');
const emptyState = document.getElementById('empty-state');
const loadingContainer = document.getElementById('loading-container');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');
const toastIcon = document.getElementById('toast-icon');

// Modals
const addModal = document.getElementById('add-modal-overlay');
const editModal = document.getElementById('edit-modal-overlay');
const deleteModal = document.getElementById('delete-modal-overlay');

// Forms
const addForm = document.getElementById('add-movie-form');
const editForm = document.getElementById('edit-movie-form');

// Controls
const searchInput = document.getElementById('search-input');
const genreFilter = document.getElementById('genre-filter');
const watchedFilter = document.getElementById('watched-filter');
const sortSelect = document.getElementById('sort-select');

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('navbar-username').textContent = `Hi, ${username}`;
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.href = 'login.html';
    });

    fetchMovies();
    setupEventListeners();
});

// Helper for authenticated fetches
async function authFetch(url, options = {}) {
    if (!options.headers) {
        options.headers = {};
    }
    options.headers['Authorization'] = `Bearer ${token}`;
    
    const response = await fetch(url, options);
    
    if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.href = 'login.html';
        throw new Error('Unauthorized');
    }
    
    return response;
}

async function fetchMovies() {
    showLoading();
    try {
        const response = await authFetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch movies');
        const movies = await response.json();
        
        setTimeout(() => {
            hideLoading();
            renderMovies(movies);
        }, 300);
    } catch (error) {
        console.error('Error fetching movies:', error);
        hideLoading();
        showToast('Failed to load movies.', 'error');
    }
}

async function addMovie(movieData) {
    try {
        const response = await authFetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(movieData)
        });

        if (!response.ok) throw new Error('Failed to add movie');

        closeModal(addModal);
        addForm.reset();
        showToast('Movie added successfully!', 'success');
        fetchMovies();
    } catch (error) {
        showToast('Failed to add movie', 'error');
    }
}

async function updateMovie(id, movieData) {
    try {
        const response = await authFetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(movieData)
        });

        if (!response.ok) throw new Error('Failed to update movie');

        closeModal(editModal);
        showToast('Movie updated successfully!', 'success');
        fetchMovies();
    } catch (error) {
        showToast('Failed to update movie', 'error');
    }
}

async function deleteMovie(id) {
    try {
        const response = await authFetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete movie');

        closeModal(deleteModal);
        showToast('Movie deleted successfully!', 'success');
        fetchMovies();
    } catch (error) {
        showToast('Failed to delete movie', 'error');
    }
}

async function applyFiltersAndSearch() {
    const searchTerm = searchInput.value.trim();
    const genre = genreFilter.value;
    const watched = watchedFilter.value;
    const sortBy = sortSelect.value;

    showLoading();
    try {
        let url = API_URL;

        if (searchTerm) url = `${API_URL}/search?title=${encodeURIComponent(searchTerm)}`;
        else if (genre) url = `${API_URL}/genre?genre=${encodeURIComponent(genre)}`;
        else if (watched !== "") url = `${API_URL}/watched?watched=${watched}`;
        else if (sortBy === "rating") url = `${API_URL}/sort/rating`;
        else if (sortBy === "year") url = `${API_URL}/sort/year`;

        const response = await authFetch(url);
        if (!response.ok) throw new Error('Failed to fetch filtered movies');
        
        const movies = await response.json();
        hideLoading();
        renderMovies(movies);

    } catch (error) {
        hideLoading();
        showToast('Failed to apply filters', 'error');
    }
}

function renderMovies(movies) {
    moviesGrid.innerHTML = '';
    if (movies.length === 0) {
        moviesGrid.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    emptyState.style.display = 'none';
    moviesGrid.style.display = 'grid';

    movies.forEach(movie => {
        const card = document.createElement('div');
        card.className = 'movie-card';
        const stars = movie.rating ? '⭐'.repeat(movie.rating) : 'No rating yet';
        const badgeClass = movie.watched ? 'badge-watched' : 'badge-unwatched';
        const badgeText = movie.watched ? 'Watched ✅' : 'Unwatched ⬜';

        card.innerHTML = `
            <div class="movie-card-header">
                <span class="badge ${badgeClass}">${badgeText}</span>
            </div>
            <h3 class="movie-title" title="${movie.title}">${movie.title}</h3>
            <p class="movie-director">${movie.director}</p>
            <div class="movie-details">
                <span class="movie-genre">${movie.genre || 'Unknown Genre'}</span>
                <span class="movie-year">${movie.releaseYear || 'Unknown Year'}</span>
            </div>
            <div class="movie-rating">${stars}</div>
            <div class="movie-actions">
                <button class="btn btn-secondary btn-small" onclick="openEditModal(${movie.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="openDeleteModal(${movie.id}, '${movie.title.replace(/'/g, "\\'")}')">Delete</button>
            </div>
        `;
        moviesGrid.appendChild(card);
    });
}

function openModal(modalOverlay) { modalOverlay.classList.add('active'); }
function closeModal(modalOverlay) { modalOverlay.classList.remove('active'); }

async function openEditModal(id) {
    try {
        const response = await authFetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Failed to fetch movie details');
        const movie = await response.json();

        document.getElementById('edit-movie-id').value = movie.id;
        document.getElementById('edit-title').value = movie.title;
        document.getElementById('edit-director').value = movie.director;
        document.getElementById('edit-genre').value = movie.genre || '';
        document.getElementById('edit-year').value = movie.releaseYear || '';
        document.getElementById('edit-rating').value = movie.rating || '';
        document.getElementById('edit-watched').checked = movie.watched;

        openModal(editModal);
    } catch (error) {
        showToast('Failed to load movie details', 'error');
    }
}

function openDeleteModal(id, title) {
    document.getElementById('delete-movie-id').value = id;
    document.getElementById('delete-movie-title').textContent = title;
    openModal(deleteModal);
}

function setupEventListeners() {
    document.getElementById('add-movie-btn').addEventListener('click', () => openModal(addModal));
    document.getElementById('empty-state-add-btn').addEventListener('click', () => openModal(addModal));
    document.getElementById('add-modal-close').addEventListener('click', () => closeModal(addModal));
    document.getElementById('edit-modal-close').addEventListener('click', () => closeModal(editModal));
    document.getElementById('delete-modal-close').addEventListener('click', () => closeModal(deleteModal));
    document.getElementById('delete-cancel-btn').addEventListener('click', () => closeModal(deleteModal));

    [addModal, editModal, deleteModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal(modal);
        });
    });

    addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const movieData = {
            title: document.getElementById('add-title').value,
            director: document.getElementById('add-director').value,
            genre: document.getElementById('add-genre').value || null,
            releaseYear: document.getElementById('add-year').value ? parseInt(document.getElementById('add-year').value) : null,
            rating: document.getElementById('add-rating').value ? parseInt(document.getElementById('add-rating').value) : null,
            watched: document.getElementById('add-watched').checked
        };
        addMovie(movieData);
    });

    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-movie-id').value;
        const movieData = {
            title: document.getElementById('edit-title').value,
            director: document.getElementById('edit-director').value,
            genre: document.getElementById('edit-genre').value || null,
            releaseYear: document.getElementById('edit-year').value ? parseInt(document.getElementById('edit-year').value) : null,
            rating: document.getElementById('edit-rating').value ? parseInt(document.getElementById('edit-rating').value) : null,
            watched: document.getElementById('edit-watched').checked
        };
        updateMovie(id, movieData);
    });

    document.getElementById('delete-confirm-btn').addEventListener('click', () => {
        deleteMovie(document.getElementById('delete-movie-id').value);
    });

    searchInput.addEventListener('input', () => {
        clearTimeout(window.searchTimeout);
        window.searchTimeout = setTimeout(applyFiltersAndSearch, 300);
    });

    genreFilter.addEventListener('change', applyFiltersAndSearch);
    watchedFilter.addEventListener('change', applyFiltersAndSearch);
    sortSelect.addEventListener('change', applyFiltersAndSearch);
}

function showLoading() {
    loadingContainer.style.display = 'flex';
    moviesGrid.style.display = 'none';
    emptyState.style.display = 'none';
}

function hideLoading() {
    loadingContainer.style.display = 'none';
}

function showToast(message, type = 'success') {
    toastMessage.textContent = message;
    if (type === 'error') {
        toast.classList.add('error');
        toastIcon.textContent = '❌';
    } else {
        toast.classList.remove('error');
        toastIcon.textContent = '✅';
    }
    toast.classList.add('show');
    setTimeout(() => { toast.classList.remove('show'); }, 3000);
}
