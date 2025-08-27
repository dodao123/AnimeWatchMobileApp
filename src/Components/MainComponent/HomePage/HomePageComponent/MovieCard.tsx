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

const { width } = Dimensions.get('window');

interface MovieCardProps {
  title: string;
  subtitle: string;
  imageUri: string;
  tags?: string[];
  isNew?: boolean;
}

export const MovieCard: React.FC<MovieCardProps> = ({ 
  title, 
  subtitle, 
  imageUri, 
  tags = [], 
  isNew = false 
}) => {
  return (
    <TouchableOpacity style={styles.movieCard}>
      <View style={styles.movieImageContainer}>
        <Image source={{ uri: imageUri }} style={styles.movieImage} />
        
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
          {tags.map((tag, index) => (
            <View key={index} style={[styles.movieTag, 
              tag === 'TOP 10' ? styles.topTag : 
              tag === '4K' ? styles.qualityTag :
              tag === 'Free' ? styles.freeTag : 
              tag === 'Limited free' ? styles.limitedTag :
              tag === 'Vietnamese Ver.' ? styles.vietnameseTag : styles.defaultTag
            ]}>
              <Text style={styles.movieTagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
      
      <View style={styles.movieInfo}>
        <Text style={styles.movieTitle} numberOfLines={2}>{title}</Text>
        <Text style={styles.movieSubtitle} numberOfLines={2}>{subtitle}</Text>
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
  qualityTag: {
    backgroundColor: 'rgba(116, 185, 255, 0.95)',
  },
  freeTag: {
    backgroundColor: 'rgba(0, 212, 170, 0.95)',
  },
  limitedTag: {
    backgroundColor: 'rgba(0, 212, 170, 0.95)',
  },
  vietnameseTag: {
    backgroundColor: 'rgba(255, 193, 7, 0.95)',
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

export default MovieCard;
