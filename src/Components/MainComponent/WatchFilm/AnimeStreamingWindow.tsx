import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  BackHandler,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { VideoPlayer } from './OthersComponent/VideoPlayer';
import { EpisodeSection } from './OthersComponent/EpisodeSection';
import { AnimeItem } from '../../../services/AnimeServices';

interface AnimeStreamingWindowProps {
  anime: AnimeItem;
  onBack: () => void;
  onUpgradeToVip?: () => void;
}

export const AnimeStreamingWindow: React.FC<AnimeStreamingWindowProps> = ({ anime, onBack, onUpgradeToVip }) => {
  const [loading, setLoading] = useState(true);
  const [currentEpisode, setCurrentEpisode] = useState(parseInt(anime.episode) || 1);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [currentEmbedUrl, setCurrentEmbedUrl] = useState(anime.embed_url);

  const fetchEpisodes = useCallback(async () => {
    try {
      // Generate episodes based on current episode number
      const totalEpisodes = Math.max(parseInt(anime.episode) || 1, 12); // At least 12 episodes
      const episodeList = Array.from({ length: totalEpisodes }, (_, index) => ({
        id: index + 1,
        episode_number: index + 1,
        name: `${anime.title} - Episode ${index + 1}`,
        air_date: anime.year,
        runtime: 24,
        overview: `Episode ${index + 1} of ${anime.title}`,
      }));
      
      setEpisodes(episodeList);
    } catch (error) {
      console.error('Error fetching episodes:', error);
    } finally {
      setLoading(false);
    }
  }, [anime.title, anime.episode, anime.year]);

  useEffect(() => {
    const backAction = () => {
      onBack();
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    
    // Fetch episodes for this anime
    fetchEpisodes();

    return () => backHandler.remove();
  }, [onBack, fetchEpisodes]);

  const handleEpisodeSelect = (episode: any) => {
    const episodeNumber = episode.episode_number;
    setCurrentEpisode(episodeNumber);
    
    // Generate new embed URL for selected episode
    const formattedTitle = anime.title.toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-');
    
    const newEmbedUrl = `https://2anime.xyz/embed/${formattedTitle}-episode-${episodeNumber}`;
    console.log(`Switching to episode ${episodeNumber}`);
    console.log(`New URL: ${newEmbedUrl}`);
    setCurrentEmbedUrl(newEmbedUrl);
  };

  // Convert anime to movie-like object for VideoPlayer
  const animeAsMovie = {
    id: parseInt(anime.link_url.replace(/\D/g, '')) || Math.random() * 1000000,
    title: anime.title,
    overview: anime.description,
    poster_path: null,
    backdrop_path: null,
    release_date: `${anime.year}-01-01`,
    vote_average: 8.5,
    genre_ids: [],
    popularity: 100,
    adult: false,
    original_language: 'ja',
    original_title: anime.title_jp,
    video: true,
    vote_count: 1000,
    // Anime-specific properties - use current embed URL
    anime_embed_url: currentEmbedUrl,
    thumbnail_url: anime.thumbnail_url,
    episode: currentEpisode.toString(),
    genres: anime.genres
  };

  if (loading) {
    return (
      <LinearGradient
        colors={['#0D1B2A', '#1B263B', '#2A4158', '#0D1B2A']}
        style={styles.container}
      >
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading anime...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#0D1B2A', '#1B263B', '#2A4158', '#0D1B2A']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      
      <ScrollView 
        style={styles.scrollableContent}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
      >
        {/* Fixed Video Player Section at top */}
        <View style={styles.videoPlayerContainer}>
          <VideoPlayer 
            key={`${anime.title}-episode-${currentEpisode}`}
            movie={animeAsMovie as any} 
            onBack={onBack}
          />
        </View>
        
        {/* Content flows naturally below video */}
        <View style={styles.contentContainer}>
          {/* Anime Info Section */}
          <View style={styles.animeInfoSection}>
            <Text style={styles.animeTitle}>{anime.title}</Text>
            <Text style={styles.animeSubtitle}>{anime.title_jp}</Text>
            <Text style={styles.animeDetails}>
              Episode {currentEpisode} • {anime.year} • {anime.genres}
            </Text>
            <Text style={styles.animeDescription}>{anime.description}</Text>
          </View>

          {/* Episodes Section */}
          <View style={styles.episodesSection}>
            <Text style={styles.sectionTitle}>Episodes</Text>
            <EpisodeSection 
              episodes={episodes}
              currentEpisode={currentEpisode}
              onEpisodeSelect={handleEpisodeSelect}
              onUpgradeToVip={onUpgradeToVip}
            />
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  videoPlayerContainer: {
    backgroundColor: 'transparent',
  },
  scrollableContent: {
    flex: 1,
  },
  contentContainer: {
    backgroundColor: 'transparent',
  },
  scrollContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#8A9BAE',
    fontSize: 16,
    fontStyle: 'italic',
  },
  animeInfoSection: {
    padding: 20,
  },
  animeTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  animeSubtitle: {
    color: '#8A9BAE',
    fontSize: 18,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  animeDetails: {
    color: '#00D4AA',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
  },
  animeDescription: {
    color: '#E2E8F0',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'justify',
  },
  episodesSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
});

export default AnimeStreamingWindow;
