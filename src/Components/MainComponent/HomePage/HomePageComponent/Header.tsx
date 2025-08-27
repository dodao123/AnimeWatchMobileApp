import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useUser } from '../../../../contexts/UserContext';

interface HeaderProps {
  isScrolled?: boolean;
  hasUnifiedBackground?: boolean;
  currentTab?: string;
  onSearch?: (query: string) => void;
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  isScrolled = false, 
  hasUnifiedBackground = false,
  currentTab = 'For You',
  onSearch,
  searchQuery = '',
  onSearchQueryChange
}) => {
  const [isSearching, setIsSearching] = useState(false);
  const { user, isLoggedIn } = useUser();
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);

  const handleSearchChange = useCallback((text: string) => {
    setLocalSearchQuery(text);
    onSearchQueryChange?.(text);
  }, [onSearchQueryChange]);

  const handleSearchSubmit = useCallback(() => {
    if (localSearchQuery.trim()) {
      onSearch?.(localSearchQuery.trim());
    }
  }, [localSearchQuery, onSearch]);

  const getPlaceholderText = () => {
    switch (currentTab) {
      case 'Anime':
        return 'Search anime...';
      case 'Movie':
        return 'Search movies...';
      case 'Drama':
        return 'Search dramas...';
      default:
        return 'Search movies & shows...';
    }
  };
  return (
    <View style={styles.container}>
      {isScrolled && !hasUnifiedBackground && (
        <LinearGradient
          colors={['rgba(45, 55, 72, 0.98)', 'rgba(74, 85, 104, 0.98)', 'rgba(45, 55, 72, 0.98)']}
          style={styles.scrolledBackground}
        />
      )}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.logo}>MOVIE</Text>
        </View>
        
        <View style={styles.headerCenter}>
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              <TextInput
                style={styles.searchInput}
                placeholder={getPlaceholderText()}
                placeholderTextColor="#8A9BAE"
                value={localSearchQuery}
                onChangeText={handleSearchChange}
                onSubmitEditing={handleSearchSubmit}
                returnKeyType="search"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity style={styles.searchButton} onPress={handleSearchSubmit}>
                <Ionicons name="search" size={18} color="#8A9BAE" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
        
        <View style={styles.headerRight}>
          {isLoggedIn && user?.isVip ? (
            <View style={styles.vipActiveButton}>
              <LinearGradient
                colors={['#00ff88', '#00d4aa', '#00bfa5']}
                style={styles.vipGradient}
              >
                <Ionicons name="checkmark-circle" size={14} color="#fff" />
                <Text style={styles.vipText}>VIP</Text>
              </LinearGradient>
            </View>
          ) : (
            <TouchableOpacity style={styles.vipButton}>
              <LinearGradient
                colors={['#FF6B35', '#FF8E53', '#FFA86B']}
                style={styles.vipGradient}
              >
                <Ionicons name="diamond" size={14} color="#fff" />
                <Text style={styles.vipText}>VIP</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  scrolledBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 12,
    backgroundColor: 'transparent',
    position: 'relative',
    zIndex: 2,
  },
  headerLeft: {
    flex: 0.8,
  },
  logo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00D4AA',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  headerCenter: {
    flex: 2.5,
    marginHorizontal: 12,
  },
  searchContainer: {
    position: 'relative',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 0,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '400',
  },
  searchButton: {
    padding: 4,
  },
  headerRight: {
    flex: 0.7,
    alignItems: 'flex-end',
  },
  vipButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  vipActiveButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  vipGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  vipText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 4,
    fontSize: 14,
  },
});

export default Header;