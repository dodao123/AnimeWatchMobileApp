import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Header,
  NavigationTabs,
  TMDBFeaturedBanner,
  TMDBMovieRows,
  BottomNavigation
} from '../../Components/MainComponent/HomePage/HomePageComponent';
import { AnimeRows } from '../../Components/MainComponent/HomePage/HomePageComponent/Anime/AnimeRows';
import { AnimeFeaturedBanner } from '../../Components/MainComponent/HomePage/HomePageComponent/Anime/AnimeFeaturedBanner';
import { SearchResults, SearchService, SearchResult } from '../../Components/MainComponent/HomePage/HomePageComponent/SearchFilm';
import { ProfilePage } from '../Profile/ProfilePage';
import { StreamingWindow } from '../../Components/MainComponent/WatchFilm/StreamingWindow';
import { AnimeStreamingWindow } from '../../Components/MainComponent/WatchFilm/AnimeStreamingWindow';
import { AuthPage } from '../Auth/AuthPage';
import { Movie } from '../../services/TMDBService';
import { AnimeItem } from '../../services/AnimeServices';

// Main App Component
const MovieStreamingApp = () => {
  const [currentTab, setCurrentTab] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);
  const [selectedAnime, setSelectedAnime] = useState<AnimeItem | null>(null);
  const [navigationTab, setNavigationTab] = useState(0); // 0: For You, 1: Anime, 2: Drama, 3: Movie
  const [showAuthPage, setShowAuthPage] = useState(false);
  
  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const handleTabChange = (tabIndex: number) => {
    setCurrentTab(tabIndex);
  };

  const handleNavigationTabChange = (tabIndex: number) => {
    setNavigationTab(tabIndex);
    // Reset selections when changing navigation tab
    setSelectedMovieId(null);
    setSelectedAnime(null);
    // Clear search when changing tabs
    setSearchQuery('');
    setSearchResults([]);
    setShowSearchResults(false);
  };

  // Search handlers
  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setShowSearchResults(false);
      setSearchResults([]);
      return;
    }

    console.log('handleSearch called with:', query);
    console.log('Current navigationTab:', navigationTab);
    
    setIsSearching(true);
    setShowSearchResults(true);
    
    try {
      const contentType = navigationTab === 1 ? 'anime' : 'movie';
      console.log('Searching for contentType:', contentType);
      
      const results = await SearchService.search(query, contentType);
      console.log('Search results received:', results.length, 'items');
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [navigationTab]);

  const handleSearchQueryChange = useCallback((query: string) => {
    setSearchQuery(query);
    // Auto search on input with debounce could be added here
    if (!query.trim()) {
      setShowSearchResults(false);
      setSearchResults([]);
    }
  }, []);

  const handleBackToHome = () => {
    setCurrentTab(0);
    setSelectedMovieId(null);
    setSelectedAnime(null);
    setShowAuthPage(false);
  };

  const handleMoviePress = useCallback((movie: Movie) => {
    console.log('Movie pressed:', movie.title);
    // Always allow access to movies - VIP status will be checked in video player
    setSelectedMovieId(movie.id);
  }, []);

  const handleAnimePress = useCallback((anime: AnimeItem) => {
    console.log('Anime pressed:', anime.title);
    // Always allow access to anime - VIP status will be checked in episode selection
    setSelectedAnime(anime);
  }, []);

  const handleUpgradeToVip = () => {
    setShowAuthPage(true);
  };

  const handleAuthSuccess = () => {
    setShowAuthPage(false);
    // User is now logged in, they can access content
  };

  const handleSearchResultPress = useCallback((result: SearchResult) => {
    if (result.type === 'movie') {
      // Convert SearchResult to Movie and navigate
      const movie = result.rawData as Movie;
      handleMoviePress(movie);
    } else if (result.type === 'anime') {
      // Convert SearchResult to AnimeItem and navigate
      const anime = result.rawData as AnimeItem;
      handleAnimePress(anime);
    }
  }, [handleAnimePress, handleMoviePress]);

  const handleScroll = (event: any) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    setIsScrolled(scrollY > 50); // Khi scroll xuống hơn 50px thì hiện background
  };

  // If showing auth page for VIP access
  if (showAuthPage) {
    return <AuthPage onLoginSuccess={handleAuthSuccess} onBackToHome={handleBackToHome} />;
  }

  // If anime is selected, show AnimeStreamingWindow
  if (selectedAnime) {
    return <AnimeStreamingWindow anime={selectedAnime} onBack={handleBackToHome} onUpgradeToVip={handleUpgradeToVip} />;
  }

  // If a movie is selected, show StreamingWindow
  if (selectedMovieId) {
    return <StreamingWindow movieId={selectedMovieId} onBack={handleBackToHome} onUpgradeToVip={handleUpgradeToVip} />;
  }

  // If "Me" tab is selected (index 4), show ProfilePage
  if (currentTab === 4) {
    return <ProfilePage onBackToHome={handleBackToHome} />;
  }

  // Render content based on navigation tab
  const renderContent = () => {
    // Show search results if searching
    if (showSearchResults) {
      return (
        <SearchResults
          results={searchResults}
          searchQuery={searchQuery}
          onItemPress={handleSearchResultPress}
          isLoading={isSearching}
        />
      );
    }

    switch (navigationTab) {
      case 0: // For You
        return (
          <>
            <TMDBFeaturedBanner />
            <View style={styles.moviesSection}>
              <TMDBMovieRows onMoviePress={handleMoviePress} />
            </View>
          </>
        );
      case 1: // Anime
        return (
          <>
            <AnimeFeaturedBanner onAnimePress={handleAnimePress} />
            <View style={styles.moviesSection}>
              <AnimeRows onAnimePress={handleAnimePress} />
            </View>
          </>
        );
      case 2: // Drama
        return (
          <View style={styles.moviesSection}>
            <TMDBMovieRows onMoviePress={handleMoviePress} />
          </View>
        );
      case 3: // Movie
        return (
          <View style={styles.moviesSection}>
            <TMDBMovieRows onMoviePress={handleMoviePress} />
          </View>
        );
      default:
        return (
          <>
            <TMDBFeaturedBanner />
            <View style={styles.moviesSection}>
              <TMDBMovieRows onMoviePress={handleMoviePress} />
            </View>
          </>
        );
    }
  };

  return (
    <LinearGradient
      colors={['#0D1B2A', '#1B263B', '#2A4158', '#0D1B2A']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      
      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={showSearchResults ? styles.searchContentContainer : undefined}
      >
        {renderContent()}
      </ScrollView>
      
      {/* Header và NavigationTabs đặt lên trên với position absolute */}
      <View style={styles.overlayHeader}>
        {isScrolled && (
          <LinearGradient
            colors={[
              'rgba(45, 55, 72, 0.98)',
              'rgba(74, 85, 104, 0.96)', 
              'rgba(45, 55, 72, 0.92)',
              'rgba(74, 85, 104, 0.88)'
            ]}
            style={styles.unifiedBackground}
          />
        )}
        <Header 
          isScrolled={isScrolled} 
          hasUnifiedBackground={isScrolled}
          currentTab={['For You', 'Anime', 'Drama', 'Movie'][navigationTab]}
          onSearch={handleSearch}
          searchQuery={searchQuery}
          onSearchQueryChange={handleSearchQueryChange}
        />
        <NavigationTabs 
          isScrolled={isScrolled} 
          hasUnifiedBackground={isScrolled}
          activeTab={navigationTab}
          onTabChange={handleNavigationTabChange}
        />
      </View>
      
      <BottomNavigation activeTab={currentTab} onTabChange={handleTabChange} />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  moviesSection: {
    paddingBottom: 24,
  },
  movieRow: {
    marginBottom: 24,
  },
  overlayHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  unifiedBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  searchContentContainer: {
    paddingTop: 150, // Space for Header + NavigationTabs
    minHeight: '100%',
  },
});

export default MovieStreamingApp;
