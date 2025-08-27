import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SearchResult {
  id: number | string;
  title: string;
  poster_path?: string;
  thumbnail_url?: string;
  release_date?: string;
  year?: string;
  vote_average?: number;
  overview?: string;
  description?: string;
  type: 'movie' | 'anime';
  episode?: string;
  genres?: string;
}

interface SearchResultsProps {
  results: SearchResult[];
  searchQuery: string;
  onItemPress: (item: SearchResult) => void;
  isLoading?: boolean;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  searchQuery,
  onItemPress,
  isLoading = false,
}) => {
  const renderSearchItem = ({ item }: { item: SearchResult }) => {
    const imageUrl = item.type === 'movie' 
      ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
      : item.thumbnail_url;

    const year = item.type === 'movie' 
      ? item.release_date?.substring(0, 4)
      : item.year;

    const rating = item.type === 'movie' ? item.vote_average : null;
    const description = item.type === 'movie' ? item.overview : item.description;

    return (
      <TouchableOpacity
        style={styles.searchItem}
        onPress={() => onItemPress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.searchItemContent}>
          <View style={styles.posterContainer}>
            <Image
              source={{ 
                uri: imageUrl || 'https://via.placeholder.com/300x450?text=No+Image'
              }}
              style={styles.searchPoster}
              resizeMode="cover"
            />
            {item.type === 'anime' && item.episode && (
              <View style={styles.episodeBadge}>
                <Text style={styles.episodeBadgeText}>EP {item.episode}</Text>
              </View>
            )}
            {item.type === 'movie' && rating && rating > 0 && (
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={12} color="#FFD700" />
                <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
              </View>
            )}
          </View>
          
          <View style={styles.searchInfo}>
            <Text style={styles.searchTitle} numberOfLines={2}>
              {item.title}
            </Text>
            
            <View style={styles.searchMeta}>
              <View style={styles.typeTag}>
                <Text style={[
                  styles.typeTagText,
                  item.type === 'anime' ? styles.animeTag : styles.movieTag
                ]}>
                  {item.type === 'anime' ? 'ANIME' : 'MOVIE'}
                </Text>
              </View>
              {year && (
                <Text style={styles.yearText}>{year}</Text>
              )}
            </View>

            {item.type === 'anime' && item.genres && (
              <Text style={styles.genresText} numberOfLines={1}>
                {item.genres}
              </Text>
            )}
            
            {description && (
              <Text style={styles.searchDescription} numberOfLines={3}>
                {description}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Searching...</Text>
        </View>
      </View>
    );
  }

  if (results.length === 0 && searchQuery) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="search" size={48} color="#8A9BAE" />
          <Text style={styles.emptyTitle}>No results found</Text>
          <Text style={styles.emptyText}>
            Try searching with different keywords
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsTitle}>
          Search Results ({results.length})
        </Text>
        <Text style={styles.searchQueryText}>&ldquo;{searchQuery}&rdquo;</Text>
      </View>
      
      <FlatList
        data={results}
        renderItem={renderSearchItem}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.resultsList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    color: '#8A9BAE',
    fontSize: 16,
    fontStyle: 'italic',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    color: '#8A9BAE',
    fontSize: 14,
    textAlign: 'center',
  },
  resultsHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  resultsTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  searchQueryText: {
    color: '#00D4AA',
    fontSize: 14,
    fontStyle: 'italic',
  },
  resultsList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchItem: {
    marginVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  searchItemContent: {
    flexDirection: 'row',
    padding: 12,
  },
  posterContainer: {
    position: 'relative',
    marginRight: 12,
  },
  searchPoster: {
    width: 80,
    height: 120,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  episodeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0, 212, 170, 0.9)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  episodeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  searchInfo: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  searchTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
    lineHeight: 20,
  },
  searchMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeTag: {
    marginRight: 8,
  },
  typeTagText: {
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  animeTag: {
    backgroundColor: 'rgba(255, 107, 53, 0.9)',
    color: '#FFFFFF',
  },
  movieTag: {
    backgroundColor: 'rgba(59, 130, 246, 0.9)',
    color: '#FFFFFF',
  },
  yearText: {
    color: '#8A9BAE',
    fontSize: 12,
    fontWeight: '500',
  },
  genresText: {
    color: '#00D4AA',
    fontSize: 12,
    marginBottom: 6,
  },
  searchDescription: {
    color: '#D1D5DB',
    fontSize: 13,
    lineHeight: 18,
  },
});

export default SearchResults;
