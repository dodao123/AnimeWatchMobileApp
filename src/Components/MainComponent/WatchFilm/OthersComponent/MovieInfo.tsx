import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Movie } from '../../../../services/TMDBService';
import { useUser } from '../../../../contexts/UserContext';

interface MovieInfoProps {
  movie: Movie;
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
}

export const MovieInfo: React.FC<MovieInfoProps> = ({ 
  movie, 
  selectedLanguage, 
  onLanguageChange 
}) => {
  const languages = ['Mandarin', 'Vietnamese', 'English'];
  const { user, isLoggedIn } = useUser();
  
  const getRating = () => {
    return movie.vote_average ? movie.vote_average.toFixed(1) : '8.5';
  };

  const getYear = () => {
    return movie.release_date ? new Date(movie.release_date).getFullYear() : '2025';
  };

  return (
    <View style={styles.container}>
      {/* Movie Title */}
      <Text style={styles.title}>{movie.title}</Text>
      
      {/* Rating and Info */}
      <View style={styles.ratingContainer}>
        <View style={styles.ratingBadge}>
          <Ionicons name="star" size={16} color="#00D4AA" />
          <Text style={styles.ratingText}>{getRating()}</Text>
        </View>
        <Text style={styles.movieInfo}>
          {getYear()} | T13 | Subtitle | Chinese Mainland | Romance
        </Text>
      </View>

      {/* Description */}
      <Text style={styles.description}>
        {movie.overview || `The costume drama "${movie.title}" is directed by He Honghui ("And the Winner Is Love") and...`}
      </Text>
      
      <TouchableOpacity style={styles.viewMoreButton}>
        <Text style={styles.viewMoreText}>View More</Text>
      </TouchableOpacity>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="download-outline" size={24} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="share-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Language Selection */}
      <View style={styles.languageSection}>
        <Text style={styles.sectionTitle}>Language</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.languageScroll}
        >
          {languages.map((language, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.languageButton,
                selectedLanguage === language && styles.selectedLanguageButton
              ]}
              onPress={() => onLanguageChange(language)}
            >
              <Text style={[
                styles.languageText,
                selectedLanguage === language && styles.selectedLanguageText
              ]}>
                {language}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Episode Info */}
      <View style={styles.episodeInfo}>
        <Text style={styles.episodeText}>
          {isLoggedIn && user?.isVip ? 'All Episodes Available' : 'Episodes 1-12 Free'}
        </Text>
        <Text style={styles.episodeSubtext}>
          {isLoggedIn && user?.isVip 
            ? 'VIP: Unlimited access to all episodes and content.'
            : 'Watch first 12 episodes free. Upgrade to VIP for unlimited access.'
          }
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 212, 170, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  ratingText: {
    color: '#00D4AA',
    fontSize: 14,
    fontWeight: 'bold',
  },
  movieInfo: {
    color: '#8A9BAE',
    fontSize: 14,
    flex: 1,
  },
  description: {
    color: '#E2E8F0',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 8,
  },
  viewMoreButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  viewMoreText: {
    color: '#00D4AA',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 32,
  },
  actionButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  languageSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  languageScroll: {
    marginBottom: 8,
  },
  languageButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  selectedLanguageButton: {
    backgroundColor: '#00D4AA',
    borderColor: '#00D4AA',
  },
  languageText: {
    color: '#8A9BAE',
    fontSize: 14,
    fontWeight: '500',
  },
  selectedLanguageText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  episodeInfo: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  episodeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  episodeSubtext: {
    color: '#8A9BAE',
    fontSize: 14,
    lineHeight: 20,
  },
});

export default MovieInfo;
