package com.moviemanager.service;

import com.moviemanager.entity.Movie;
import com.moviemanager.entity.User;
import com.moviemanager.repository.MovieRepository;
import com.moviemanager.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MovieService {

    private final MovieRepository movieRepository;
    private final UserRepository userRepository;

    public MovieService(MovieRepository movieRepository, UserRepository userRepository) {
        this.movieRepository = movieRepository;
        this.userRepository = userRepository;
    }

    private User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }

    public Movie addMovie(Movie movie, String username) {
        if (movie.getRating() != null && (movie.getRating() < 1 || movie.getRating() > 10)) {
            throw new RuntimeException("Rating must be between 1 and 10");
        }
        
        User user = getUserByUsername(username);
        movie.setUser(user);
        
        return movieRepository.save(movie);
    }

    public List<Movie> getAllMovies(String username) {
        User user = getUserByUsername(username);
        return movieRepository.findByUserId(user.getId());
    }

    public Movie getMovieById(Long id, String username) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Movie not found with id: " + id));
                
        if (!movie.getUser().getUsername().equals(username)) {
            throw new RuntimeException("Unauthorized: You do not own this movie");
        }
        
        return movie;
    }

    public Movie updateMovie(Long id, Movie updatedMovie, String username) {
        Movie existingMovie = getMovieById(id, username);

        if (updatedMovie.getRating() != null && (updatedMovie.getRating() < 1 || updatedMovie.getRating() > 10)) {
            throw new RuntimeException("Rating must be between 1 and 10");
        }

        existingMovie.setTitle(updatedMovie.getTitle());
        existingMovie.setDirector(updatedMovie.getDirector());
        existingMovie.setGenre(updatedMovie.getGenre());
        existingMovie.setReleaseYear(updatedMovie.getReleaseYear());
        existingMovie.setRating(updatedMovie.getRating());
        existingMovie.setWatched(updatedMovie.isWatched());

        return movieRepository.save(existingMovie);
    }

    public void deleteMovie(Long id, String username) {
        getMovieById(id, username); // Checks existence and ownership
        movieRepository.deleteById(id);
    }

    public List<Movie> searchByTitle(String title, String username) {
        User user = getUserByUsername(username);
        return movieRepository.findByUserIdAndTitleContainingIgnoreCase(user.getId(), title);
    }

    public List<Movie> getMoviesByGenre(String genre, String username) {
        User user = getUserByUsername(username);
        return movieRepository.findByUserIdAndGenre(user.getId(), genre);
    }

    public List<Movie> getMoviesByWatchedStatus(boolean watched, String username) {
        User user = getUserByUsername(username);
        return movieRepository.findByUserIdAndWatched(user.getId(), watched);
    }

    public List<Movie> getMoviesSortedByRating(String username) {
        User user = getUserByUsername(username);
        return movieRepository.findByUserIdOrderByRatingDesc(user.getId());
    }

    public List<Movie> getMoviesSortedByReleaseYear(String username) {
        User user = getUserByUsername(username);
        return movieRepository.findByUserIdOrderByReleaseYearDesc(user.getId());
    }
}
