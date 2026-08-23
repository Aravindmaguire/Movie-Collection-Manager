package com.moviemanager.controller;

import com.moviemanager.entity.Movie;
import com.moviemanager.service.MovieService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
@CrossOrigin("*")
public class MovieController {

    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @PostMapping
    public ResponseEntity<Movie> addMovie(@RequestBody Movie movie, @AuthenticationPrincipal UserDetails userDetails) {
        Movie savedMovie = movieService.addMovie(movie, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(savedMovie);
    }

    @GetMapping
    public ResponseEntity<List<Movie>> getAllMovies(@AuthenticationPrincipal UserDetails userDetails) {
        List<Movie> movies = movieService.getAllMovies(userDetails.getUsername());
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Movie> getMovieById(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        Movie movie = movieService.getMovieById(id, userDetails.getUsername());
        return ResponseEntity.ok(movie);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Movie> updateMovie(@PathVariable Long id, @RequestBody Movie movie, @AuthenticationPrincipal UserDetails userDetails) {
        Movie updatedMovie = movieService.updateMovie(id, movie, userDetails.getUsername());
        return ResponseEntity.ok(updatedMovie);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMovie(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        movieService.deleteMovie(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<Movie>> searchByTitle(@RequestParam String title, @AuthenticationPrincipal UserDetails userDetails) {
        List<Movie> movies = movieService.searchByTitle(title, userDetails.getUsername());
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/genre")
    public ResponseEntity<List<Movie>> getMoviesByGenre(@RequestParam String genre, @AuthenticationPrincipal UserDetails userDetails) {
        List<Movie> movies = movieService.getMoviesByGenre(genre, userDetails.getUsername());
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/watched")
    public ResponseEntity<List<Movie>> getMoviesByWatchedStatus(@RequestParam boolean watched, @AuthenticationPrincipal UserDetails userDetails) {
        List<Movie> movies = movieService.getMoviesByWatchedStatus(watched, userDetails.getUsername());
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/sort/rating")
    public ResponseEntity<List<Movie>> getMoviesSortedByRating(@AuthenticationPrincipal UserDetails userDetails) {
        List<Movie> movies = movieService.getMoviesSortedByRating(userDetails.getUsername());
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/sort/year")
    public ResponseEntity<List<Movie>> getMoviesSortedByReleaseYear(@AuthenticationPrincipal UserDetails userDetails) {
        List<Movie> movies = movieService.getMoviesSortedByReleaseYear(userDetails.getUsername());
        return ResponseEntity.ok(movies);
    }
}
