import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import TMDBService, { Movie, Genre } from '../../../../../services/TMDBService';

const { width } = Dimensions.get('window');

interface TMDBMovieCardProps {
  movie: Movie;
  genres: Genre[];
  onPress?: (movie: Movie) => void;
}

export const TMDBMovieCard: React.FC<TMDBMovieCardProps> = ({ movie, genres, onPress }) => {
  const imageUri = TMDBService.getPosterUrl(movie.poster_path);
  const tags = TMDBService.formatGenresToTags(movie.genre_ids, genres);
  const ratingTag = TMDBService.getRatingTag(movie.vote_average);
  const isNew = TMDBService.isNewMovie(movie.release_date);
  
  // Thêm rating tag nếu có
  if (ratingTag) {
    tags.unshift(ratingTag);
  }

  const handlePress = () => {
    if (onPress) {
      onPress(movie);
    }
  };

  // Format subtitle với thông tin phim
  const subtitle = `${new Date(movie.release_date).getFullYear()} • ⭐ ${movie.vote_average.toFixed(1)}`;

  return (
    <TouchableOpacity style={styles.movieCard} onPress={handlePress}>
      <View style={styles.movieImageContainer}>
        <Image 
          source={{ uri: imageUri || 'https://via.placeholder.com/300x400' }} 
          style={styles.movieImage} 
        />
        
        {/* Overlay gradient */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)']}
          style={styles.imageOverlay}
        />
        
        {isNew && (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>New</Text>
          </View>
        )}
        
        <View style={styles.movieTags}>
          {tags.slice(0, 2).map((tag, index) => (
            <View key={index} style={[styles.movieTag, 
              tag === 'TOP 10' ? styles.topTag : 
              tag === 'High Rating' ? styles.highRatingTag :
              tag === 'Good' ? styles.goodTag : 
              tag === 'Action' ? styles.actionTag :
              tag === 'Drama' ? styles.dramaTag :
              tag === 'Comedy' ? styles.comedyTag :
              tag === 'Thriller' ? styles.thrillerTag :
              tag === 'Romance' ? styles.romanceTag : styles.defaultTag
            ]}>
              <Text style={styles.movieTagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
      
      <View style={styles.movieInfo}>
        <Text style={styles.movieTitle} numberOfLines={2}>{movie.title}</Text>
        <Text style={styles.movieSubtitle} numberOfLines={1}>{subtitle}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  movieCard: {
    width: width * 0.32,
    marginLeft: 16,
    marginBottom: 8,
  },
  movieImageContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  movieImage: {
    width: '100%',
    height: width * 0.45,
    borderRadius: 12,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  newBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#FF4757',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    shadowColor: '#FF4757',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  newBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  movieTags: {
    position: 'absolute',
    bottom: 12,
    left: 10,
    right: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  movieTag: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    marginBottom: 4,
  },
  topTag: {
    backgroundColor: 'rgba(255, 107, 53, 0.95)',
  },
  highRatingTag: {
    backgroundColor: 'rgba(116, 185, 255, 0.95)',
  },
  goodTag: {
    backgroundColor: 'rgba(0, 212, 170, 0.95)',
  },
  actionTag: {
    backgroundColor: 'rgba(231, 76, 60, 0.95)',
  },
  dramaTag: {
    backgroundColor: 'rgba(155, 89, 182, 0.95)',
  },
  comedyTag: {
    backgroundColor: 'rgba(241, 196, 15, 0.95)',
  },
  thrillerTag: {
    backgroundColor: 'rgba(52, 73, 94, 0.95)',
  },
  romanceTag: {
    backgroundColor: 'rgba(233, 30, 99, 0.95)',
  },
  defaultTag: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  movieTagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  movieInfo: {
    paddingHorizontal: 4,
  },
  movieTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  movieSubtitle: {
    color: '#8A9BAE',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
});

export default TMDBMovieCard;