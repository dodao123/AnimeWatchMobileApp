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
import { AnimeItem } from '../../../../../services/AnimeServices';

const { width } = Dimensions.get('window');

interface AnimeCardProps {
  anime: AnimeItem;
  onPress?: (anime: AnimeItem) => void;
}

export const AnimeCard: React.FC<AnimeCardProps> = ({ anime, onPress }) => {
  const handlePress = () => {
    if (onPress) {
      onPress(anime);
    }
  };

  const genres = anime.genres.split(',').map((g: string) => g.trim()).slice(0, 2);
  const isNew = parseInt(anime.year) === new Date().getFullYear();

  return (
    <TouchableOpacity style={styles.animeCard} onPress={handlePress}>
      <View style={styles.animeImageContainer}>
        <Image 
          source={{ uri: anime.thumbnail_url || 'https://via.placeholder.com/300x400' }} 
          style={styles.animeImage} 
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

        <View style={styles.episodeBadge}>
          <Text style={styles.episodeBadgeText}>EP {anime.episode}</Text>
        </View>
        
        <View style={styles.animeTags}>
          {genres.map((genre: string, index: number) => (
            <View key={index} style={[styles.animeTag, 
              genre === 'Action' ? styles.actionTag :
              genre === 'Adventure' ? styles.adventureTag :
              genre === 'Drama' ? styles.dramaTag :
              genre === 'Fantasy' ? styles.fantasyTag :
              genre === 'Shounen' ? styles.shounenTag :
              genre === 'Romance' ? styles.romanceTag : styles.defaultTag
            ]}>
              <Text style={styles.animeTagText}>{genre}</Text>
            </View>
          ))}
        </View>
      </View>
      
      <View style={styles.animeInfo}>
        <Text style={styles.animeTitle} numberOfLines={2}>{anime.title}</Text>
        <Text style={styles.animeSubtitle} numberOfLines={1}>
          {anime.year} • {anime.title_jp}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  animeCard: {
    width: width * 0.32,
    marginLeft: 16,
    marginBottom: 8,
  },
  animeImageContainer: {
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
  animeImage: {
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
  episodeBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0, 212, 170, 0.95)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  episodeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  animeTags: {
    position: 'absolute',
    bottom: 12,
    left: 10,
    right: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  animeTag: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    marginBottom: 4,
  },
  actionTag: {
    backgroundColor: 'rgba(231, 76, 60, 0.95)',
  },
  adventureTag: {
    backgroundColor: 'rgba(52, 152, 219, 0.95)',
  },
  dramaTag: {
    backgroundColor: 'rgba(155, 89, 182, 0.95)',
  },
  fantasyTag: {
    backgroundColor: 'rgba(142, 68, 173, 0.95)',
  },
  shounenTag: {
    backgroundColor: 'rgba(241, 196, 15, 0.95)',
  },
  romanceTag: {
    backgroundColor: 'rgba(233, 30, 99, 0.95)',
  },
  defaultTag: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  animeTagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  animeInfo: {
    paddingHorizontal: 4,
  },
  animeTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  animeSubtitle: {
    color: '#8A9BAE',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
});

export default AnimeCard;