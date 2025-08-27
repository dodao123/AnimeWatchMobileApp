import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View, Text } from 'react-native';
import { TMDBMovieCard } from './TMDBMovieCard';
import TMDBService, { Movie, Genre, TMDBMovieType } from '../../../../../services/TMDBService';

interface TMDBMovieRowProps {
  title: string;
  movieType: TMDBMovieType;
  onMoviePress?: (movie: Movie) => void;
}

export const TMDBMovieRow: React.FC<TMDBMovieRowProps> = ({ title, movieType, onMoviePress }) => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Load genres and movies in parallel
        const [genresResponse, moviesResponse] = await Promise.all([
          TMDBService.getGenres(),
          TMDBService.getMoviesByType(movieType)
        ]);
        
        setGenres(genresResponse.genres);
        setMovies(moviesResponse.results.slice(0, 10)); // Lấy 10 phim đầu
      } catch (error) {
        console.error('Error loading movies:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [movieType]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading {title}...</Text>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.movieRow}>
        {movies.map((movie) => (
          <TMDBMovieCard key={movie.id} movie={movie} genres={genres} onPress={onMoviePress} />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 16,
    marginBottom: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  movieRow: {
    marginBottom: 8,
  },
  loadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loadingText: {
    color: '#8A9BAE',
    fontSize: 16,
  },
});

export default TMDBMovieRow;
