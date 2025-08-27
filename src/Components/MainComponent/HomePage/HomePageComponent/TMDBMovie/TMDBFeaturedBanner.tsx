import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import TMDBService, { Movie, Genre } from '../../../../../services/TMDBService';

const { height } = Dimensions.get('window');

export const TMDBFeaturedBanner = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loadFeaturedMovies = async () => {
      try {
        setLoading(true);
        
        // Load popular movies and genres
        const [moviesResponse, genresResponse] = await Promise.all([
          TMDBService.getPopularMovies(),
          TMDBService.getGenres()
        ]);
        
        setMovies(moviesResponse.results.slice(0, 5)); // Lấy 5 phim đầu cho banner
        setGenres(genresResponse.genres);
      } catch (error) {
        console.error('Error loading featured movies:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFeaturedMovies();
  }, []);

  // Auto slide every 3 seconds
  useEffect(() => {
    if (movies.length === 0) return;

    const interval = setInterval(() => {
      // Fade out
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        // Change movie
        setCurrentIndex((prevIndex) => (prevIndex + 1) % movies.length);
        
        // Fade in
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [movies.length, fadeAnim]);

  if (loading || movies.length === 0) {
    return (
      <View style={styles.loadingBanner}>
        <Text style={styles.loadingText}>Loading Featured Movies...</Text>
      </View>
    );
  }

  const currentMovie = movies[currentIndex];
  const backdropUri = TMDBService.getBackdropUrl(currentMovie.backdrop_path);
  const movieTags = TMDBService.formatGenresToTags(currentMovie.genre_ids, genres);
  const ratingTag = TMDBService.getRatingTag(currentMovie.vote_average);
  
  // Thêm các tag đặc biệt
  const tags = [ratingTag, 'Featured', ...movieTags.slice(0, 2)].filter(Boolean);

  return (
    <View style={styles.bannerContainer}>
      <Animated.View style={[styles.animatedContainer, { opacity: fadeAnim }]}>
        <ImageBackground
          source={{ uri: backdropUri || 'https://via.placeholder.com/1280x720' }}
          style={styles.banner}
          resizeMode="cover"
        >
          <LinearGradient
            colors={[
              'rgba(13, 27, 42, 0.1)',
              'rgba(27, 38, 59, 0.3)',
              'rgba(42, 65, 88, 0.5)',
              'rgba(13, 27, 42, 0.8)',
              'rgba(0, 0, 0, 0.9)'
            ]}
            locations={[0, 0.2, 0.4, 0.7, 1]}
            style={styles.bannerGradient}
          >
            <View style={styles.bannerContent}>
              <Text style={styles.bannerTitle}>{currentMovie.title.toUpperCase()}</Text>
              <View style={styles.bannerTags}>
                {tags.map((tag, index) => (
                  <View key={index} style={[styles.tag, 
                    tag === 'TOP 10' ? styles.topTag :
                    tag === 'Featured' ? styles.featuredTag :
                    tag === 'High Rating' ? styles.highRatingTag : styles.defaultTag
                  ]}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.bannerDescription} numberOfLines={3}>
                {currentMovie.overview}
              </Text>
              <View style={styles.movieDetails}>
                <Text style={styles.detailText}>
                  {new Date(currentMovie.release_date).getFullYear()} • ⭐ {currentMovie.vote_average.toFixed(1)}
                </Text>
              </View>
              <TouchableOpacity style={styles.playButton}>
                <LinearGradient
                  colors={['#00D4AA', '#00B894', '#00A085']}
                  style={styles.playButtonGradient}
                >
                  <Ionicons name="play" size={28} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </ImageBackground>
      </Animated.View>

      {/* Movie indicators */}
      <View style={styles.indicators}>
        {movies.map((_, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.indicator, index === currentIndex && styles.activeIndicator]}
            onPress={() => setCurrentIndex(index)}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    height: height * 0.85,
    marginTop: -90,
    marginBottom: 24,
    position: 'relative',
  },
  animatedContainer: {
    flex: 1,
  },
  banner: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  bannerGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 60,
    paddingTop: 120,
  },
  bannerContent: {
    alignItems: 'flex-start',
  },
  bannerTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    letterSpacing: 1,
  },
  bannerTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 8,
  },
  tag: {
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  topTag: {
    backgroundColor: 'rgba(255, 107, 53, 0.9)',
  },
  featuredTag: {
    backgroundColor: 'rgba(0, 212, 170, 0.9)',
  },
  highRatingTag: {
    backgroundColor: 'rgba(116, 185, 255, 0.9)',
  },
  defaultTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  bannerDescription: {
    color: '#E2E8F0',
    fontSize: 16,
    marginBottom: 12,
    maxWidth: '85%',
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  movieDetails: {
    marginBottom: 24,
  },
  detailText: {
    color: '#B0BEC5',
    fontSize: 14,
    fontWeight: '500',
    bottom: -40,
  },
  playButton: {
    position: 'absolute',
    bottom: -30,
    right: 20,
    borderRadius: 35,
    overflow: 'hidden',
    shadowColor: '#00D4AA',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  playButtonGradient: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
  },
  indicators: {
    position: 'absolute',
    bottom: 90,
    left: 20,
    flexDirection: 'row',
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  activeIndicator: {
    backgroundColor: '#00D4AA',
    width: 24,
  },
  loadingBanner: {
    height: height * 0.85,
    marginTop: -120,
    marginBottom: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(13, 27, 42, 0.8)',
  },
  loadingText: {
    color: '#8A9BAE',
    fontSize: 18,
  },
});

export default TMDBFeaturedBanner;
