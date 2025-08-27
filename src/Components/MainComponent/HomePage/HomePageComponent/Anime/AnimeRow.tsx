import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { AnimeCard } from './AnimeCard';
import AnimeServices, { AnimeItem } from '../../../../../services/AnimeServices';

interface AnimeRowProps {
  title: string;
  animeType: 'trending' | 'new';
  page?: number;
  onAnimePress?: (anime: AnimeItem) => void;
}

export const AnimeRow: React.FC<AnimeRowProps> = ({ 
  title, 
  animeType, 
  page = 1, 
  onAnimePress 
}) => {
  const [animeList, setAnimeList] = useState<AnimeItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnime = async () => {
      setLoading(true);
      try {
        let data: AnimeItem[] = [];
        
        if (animeType === 'trending') {
          data = await AnimeServices.getTrendingAnime();
        } else if (animeType === 'new') {
          data = await AnimeServices.getNewAnime(page);
        }
        
        setAnimeList(data);
      } catch (error) {
        console.error('Error fetching anime:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnime();
  }, [animeType, page]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.rowTitle}>{title}</Text>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading anime...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.rowTitle}>{title}</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {animeList.map((anime, index) => (
          <AnimeCard
            key={`${anime.link_url}-${index}`}
            anime={anime}
            onPress={onAnimePress}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  rowTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    marginLeft: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  scrollContainer: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingRight: 16,
  },
  loadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  loadingText: {
    color: '#8A9BAE',
    fontSize: 16,
    fontStyle: 'italic',
  },
});

export default AnimeRow;