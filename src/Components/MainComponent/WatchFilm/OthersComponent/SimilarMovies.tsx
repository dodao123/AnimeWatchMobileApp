import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Movie } from '../../../../services/TMDBService';

interface SimilarMoviesProps {
  movies: Movie[];
  onMoviePress: (movie: Movie) => void;
}

export const SimilarMovies: React.FC<SimilarMoviesProps> = ({ 
  movies, 
  onMoviePress 
}) => {
  const getImageUrl = (path?: string) => {
    if (path) {
      return `https://image.tmdb.org/t/p/w342${path}`;
    }
    return 'https://via.placeholder.com/342x513/333/fff?text=No+Image';
  };

  const getRating = (movie: Movie) => {
    return movie.vote_average ? movie.vote_average.toFixed(1) : '8.0';
  };

  const getYear = (movie: Movie) => {
    return movie.release_date ? new Date(movie.release_date).getFullYear() : '2025';
  };

  const renderMovieItem = (movie: Movie, index: number) => (
    <TouchableOpacity
      key={index}
      style={styles.movieItem}
      onPress={() => onMoviePress(movie)}
    >
      <View style={styles.movieImageContainer}>
        <Image 
          source={{ uri: getImageUrl(movie.poster_path) }}
          style={styles.movieImage}
          defaultSource={{ uri: 'https://via.placeholder.com/160x240/333/fff?text=?' }}
        />
        <View style={styles.ratingBadge}>
          <Ionicons name="star" size={12} color="#00D4AA" />
          <Text style={styles.ratingText}>{getRating(movie)}</Text>
        </View>
      </View>
      
      <View style={styles.movieInfo}>
        <Text style={styles.movieTitle} numberOfLines={2}>
          {movie.title}
        </Text>
        <Text style={styles.movieYear}>
          {getYear(movie)}
        </Text>
        <Text style={styles.movieGenre} numberOfLines={1}>
          Drama • Romance
        </Text>
      </View>
    </TouchableOpacity>
  );

  // Use provided movies or generate dummy data
  const displayMovies = movies.length > 0 ? movies.slice(0, 8) : [
    {
      id: 1,
      title: "Love Like the Galaxy",
      poster_path: "",
      backdrop_path: "",
      genre_ids: [18, 10749],
      popularity: 100,
      adult: false,
      original_language: "zh",
      original_title: "Love Like the Galaxy",
      video: false,
      vote_average: 8.8,
      vote_count: 1000,
      release_date: "2022-07-05",
      overview: "A romantic drama series"
    },
    {
      id: 2,
      title: "The Romance of Tiger and Rose",
      poster_path: "",
      backdrop_path: "",
      genre_ids: [18, 10749],
      popularity: 95,
      adult: false,
      original_language: "zh",
      original_title: "The Romance of Tiger and Rose",
      video: false,
      vote_average: 8.5,
      vote_count: 800,
      release_date: "2020-05-18",
      overview: "A time-travel romance"
    },
    {
      id: 3,
      title: "Ancient Love Poetry",
      poster_path: "",
      backdrop_path: "",
      genre_ids: [18, 10749],
      popularity: 90,
      adult: false,
      original_language: "zh",
      original_title: "Ancient Love Poetry",
      video: false,
      vote_average: 8.2,
      vote_count: 700,
      release_date: "2021-04-11",
      overview: "Fantasy romance drama"
    },
    {
      id: 4,
      title: "Eternal Love",
      poster_path: "",
      backdrop_path: "",
      genre_ids: [18, 10749],
      popularity: 110,
      adult: false,
      original_language: "zh",
      original_title: "Eternal Love",
      video: false,
      vote_average: 9.0,
      vote_count: 1200,
      release_date: "2017-01-30",
      overview: "Epic fantasy romance"
    },
    {
      id: 5,
      title: "The Story of Minglan",
      poster_path: "",
      backdrop_path: "",
      genre_ids: [18],
      popularity: 85,
      adult: false,
      original_language: "zh",
      original_title: "The Story of Minglan",
      video: false,
      vote_average: 8.7,
      vote_count: 900,
      release_date: "2018-12-25",
      overview: "Historical drama"
    },
    {
      id: 6,
      title: "Royal Nirvana",
      poster_path: "",
      backdrop_path: "",
      genre_ids: [18],
      popularity: 80,
      adult: false,
      original_language: "zh",
      original_title: "Royal Nirvana",
      video: false,
      vote_average: 8.3,
      vote_count: 750,
      release_date: "2019-10-14",
      overview: "Palace intrigue drama"
    }
  ] as Movie[];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Similar Movies</Text>
        <TouchableOpacity style={styles.viewAllButton}>
          <Text style={styles.viewAllText}>View All</Text>
          <Ionicons name="chevron-forward" size={16} color="#00D4AA" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.moviesScroll}
        contentContainerStyle={styles.moviesScrollContent}
      >
        {displayMovies.map((movie, index) => renderMovieItem(movie, index))}
      </ScrollView>

      {/* Recommendation Footer */}
      <View style={styles.recommendationFooter}>
        <View style={styles.recommendationIcon}>
          <Ionicons name="thumbs-up" size={16} color="#00D4AA" />
        </View>
        <Text style={styles.recommendationText}>
          Based on your viewing history and preferences
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    color: '#00D4AA',
    fontSize: 14,
    fontWeight: '500',
  },
  moviesScroll: {
    marginHorizontal: -16,
  },
  moviesScrollContent: {
    paddingHorizontal: 16,
    gap: 16,
  },
  movieItem: {
    width: 160,
  },
  movieImageContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  movieImage: {
    width: 160,
    height: 240,
    borderRadius: 12,
    backgroundColor: '#333',
  },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 2,
  },
  ratingText: {
    color: '#00D4AA',
    fontSize: 12,
    fontWeight: 'bold',
  },
  movieInfo: {
    paddingHorizontal: 4,
  },
  movieTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 20,
  },
  movieYear: {
    color: '#8A9BAE',
    fontSize: 14,
    marginBottom: 4,
  },
  movieGenre: {
    color: '#8A9BAE',
    fontSize: 12,
  },
  recommendationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    gap: 8,
  },
  recommendationIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 212, 170, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recommendationText: {
    color: '#8A9BAE',
    fontSize: 12,
    fontStyle: 'italic',
    flex: 1,
  },
});

export default SimilarMovies;
