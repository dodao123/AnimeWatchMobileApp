import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUser } from '../../../../contexts/UserContext';

interface Episode {
  id: number;
  episode_number: number;
  name: string;
  air_date?: string;
  runtime?: number;
  still_path?: string;
  overview?: string;
}

interface EpisodeSectionProps {
  episodes: Episode[];
  currentEpisode?: number;
  onEpisodeSelect: (episode: Episode) => void;
  onUpgradeToVip?: () => void;
}

export const EpisodeSection: React.FC<EpisodeSectionProps> = ({ 
  episodes, 
  currentEpisode = 1,
  onEpisodeSelect,
  onUpgradeToVip
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState('Mandarin');
  const languages = ['Mandarin', 'Vietnamese'];
  const { user, isLoggedIn } = useUser();

  // Generate dummy episodes if none provided
  const displayEpisodes = episodes.length > 0 ? episodes : 
    Array.from({ length: 24 }, (_, index) => ({
      id: index + 1,
      episode_number: index + 1,
      name: `Episode ${index + 1}`,
      air_date: '2025-01-01',
      runtime: 45,
      overview: `Episode ${index + 1} of the series`,
    }));

  const renderEpisodeItem = ({ item, index }: { item: Episode; index: number }) => {
    const isWatched = item.episode_number <= currentEpisode;
    const isCurrent = item.episode_number === currentEpisode;
    // Episodes 1-12 are free, 13+ require VIP
    const isLocked = item.episode_number > 12 && (!isLoggedIn || !user?.isVip);

    return (
      <TouchableOpacity
        style={[
          styles.episodeItem,
          isCurrent && styles.currentEpisode,
          isLocked && styles.lockedEpisode
        ]}
        onPress={() => {
          if (isLocked && onUpgradeToVip) {
            onUpgradeToVip();
          } else if (!isLocked) {
            onEpisodeSelect(item);
          }
        }}
      >
        <View style={styles.episodeInfo}>
          <View style={styles.episodeHeader}>
            <Text style={[
              styles.episodeNumber,
              isCurrent && styles.currentEpisodeText,
              isLocked && styles.lockedText
            ]}>
              {item.episode_number}
            </Text>
            {isLocked && (
              <View style={styles.lockIcon}>
                <Ionicons name="lock-closed" size={14} color="#FF6B6B" />
              </View>
            )}
            {isWatched && !isCurrent && (
              <View style={styles.watchedIcon}>
                <Ionicons name="checkmark-circle" size={16} color="#00D4AA" />
              </View>
            )}
          </View>
          <Text style={[
            styles.episodeTitle,
            isCurrent && styles.currentEpisodeText,
            isLocked && styles.lockedText
          ]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[
            styles.episodeDate,
            isLocked && styles.lockedText
          ]}>
            {item.air_date ? new Date(item.air_date).toLocaleDateString() : 'Available Now'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Episodes</Text>
        <Text style={styles.episodeCount}>24 Episodes</Text>
      </View>

      {/* Language Tabs */}
      <View style={styles.languageTabs}>
        {languages.map((language, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.languageTab,
              selectedLanguage === language && styles.activeLanguageTab
            ]}
            onPress={() => setSelectedLanguage(language)}
          >
            <Text style={[
              styles.languageTabText,
              selectedLanguage === language && styles.activeLanguageTabText
            ]}>
              {language}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Episode List */}
      <FlatList
        data={displayEpisodes}
        renderItem={renderEpisodeItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={4}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.episodeGrid}
        columnWrapperStyle={styles.episodeRow}
      />

      {/* VIP Notice - Only show if user is not VIP */}
      {(!isLoggedIn || !user?.isVip) && (
        <TouchableOpacity 
          style={styles.vipNotice}
          onPress={onUpgradeToVip}
        >
          <View style={styles.vipIcon}>
            <Ionicons name="diamond" size={16} color="#FFD700" />
          </View>
          <Text style={styles.vipText}>
            Free users: Episodes 1-12 • VIP members: All episodes unlocked
          </Text>
          <Ionicons name="chevron-forward" size={16} color="#FFD700" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  episodeCount: {
    color: '#8A9BAE',
    fontSize: 14,
    fontWeight: '500',
  },
  languageTabs: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    padding: 4,
  },
  languageTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  activeLanguageTab: {
    backgroundColor: '#00D4AA',
  },
  languageTabText: {
    color: '#8A9BAE',
    fontSize: 14,
    fontWeight: '500',
  },
  activeLanguageTabText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  episodeGrid: {
    paddingBottom: 16,
  },
  episodeRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  episodeItem: {
    width: '23%',
    aspectRatio: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentEpisode: {
    backgroundColor: 'rgba(0, 212, 170, 0.2)',
    borderColor: '#00D4AA',
  },
  lockedEpisode: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderColor: 'rgba(255, 107, 107, 0.3)',
  },
  episodeInfo: {
    alignItems: 'center',
    width: '100%',
  },
  episodeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 4,
  },
  episodeNumber: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  currentEpisodeText: {
    color: '#00D4AA',
  },
  lockedText: {
    color: '#FF6B6B',
  },
  lockIcon: {
    marginLeft: 2,
  },
  watchedIcon: {
    marginLeft: 2,
  },
  episodeTitle: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 2,
  },
  episodeDate: {
    color: '#8A9BAE',
    fontSize: 8,
    textAlign: 'center',
  },
  vipNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
    gap: 8,
  },
  vipIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vipText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
});

export default EpisodeSection;
