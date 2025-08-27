import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  StatusBar,
  BackHandler,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { VideoPlayer } from './OthersComponent/VideoPlayer';
import { MovieInfo } from './OthersComponent/MovieInfo';
import { CastSection } from './OthersComponent/CastSection';
import { EpisodeSection } from './OthersComponent/EpisodeSection';
import { SimilarMovies } from './OthersComponent/SimilarMovies';
import TMDBService, { Movie } from '../../../services/TMDBService';

interface StreamingWindowProps {
  movieId: number;
  onBack: () => void;
  onUpgradeToVip?: () => void;
}

export const StreamingWindow: React.FC<StreamingWindowProps> = ({ movieId, onBack, onUpgradeToVip }) => {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [similarMovies, setSimilarMovies] = useState<Movie[]>([]);
  const [cast, setCast] = useState<any[]>([]);
  const [crew, setCrew] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('Mandarin');
  const [currentEpisode, setCurrentEpisode] = useState(1);

  const fetchMovieData = useCallback(async () => {
    try {
      setLoading(true);
      const [movieData, similarData] = await Promise.all([
        TMDBService.getMovieDetails(movieId),
        TMDBService.getSimilarMovies(movieId)
      ]);
      
      setMovie(movieData);
      setSimilarMovies(similarData.results.slice(0, 10));
      
      // Mock cast and crew data since TMDB might not have detailed info
      setCast([
        { id: 1, name: "Zhao Lusi", character: "Cheng Shaoshang", profile_path: "" },
        { id: 2, name: "Wu Lei", character: "Ling Buyi", profile_path: "" },
        { id: 3, name: "Guo Tao", character: "Emperor", profile_path: "" },
        { id: 4, name: "Zeng Li", character: "Empress", profile_path: "" },
      ]);
      
      setCrew([
        { id: 1, name: "He Honghui", role: "Director", profile_path: "" },
      ]);
    } catch (error) {
      console.error('Error fetching movie data:', error);
    } finally {
      setLoading(false);
    }
  }, [movieId]);

  useEffect(() => {
    fetchMovieData();
    
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });

    return () => backHandler.remove();
  }, [movieId, onBack, fetchMovieData]);

  const handleSimilarMoviePress = (selectedMovie: Movie) => {
    if (selectedMovie.id !== movieId) {
      setMovie(selectedMovie);
      // In a real app, you'd navigate to the new movie
      console.log('Selected movie:', selectedMovie.title);
    }
  };

  const handleEpisodeSelect = (episode: any) => {
    setCurrentEpisode(episode.episode_number);
    console.log('Selected episode:', episode.episode_number);
  };

  if (loading || !movie) {
    return (
      <LinearGradient
        colors={['#0D1B2A', '#1B263B', '#2A4158']}
        style={styles.loadingContainer}
      >
        {/* Loading component can be added here */}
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
            movie={movie} 
            onBack={onBack}
          />
        </View>
        
        {/* Content flows naturally below video */}
        <View style={styles.contentContainer}>
          <View style={styles.movieDetails}>
            <MovieInfo 
              movie={movie}
              selectedLanguage={selectedLanguage}
              onLanguageChange={setSelectedLanguage}
            />
            
            <CastSection 
              cast={cast}
              crew={crew}
            />
            
            <EpisodeSection 
              episodes={[]}
              currentEpisode={currentEpisode}
              onEpisodeSelect={handleEpisodeSelect}
              onUpgradeToVip={onUpgradeToVip}
            />
            
            <SimilarMovies 
              movies={similarMovies}
              onMoviePress={handleSimilarMoviePress}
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
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  movieDetails: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
});

export default StreamingWindow;