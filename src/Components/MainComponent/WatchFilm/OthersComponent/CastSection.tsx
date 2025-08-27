import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CastMember {
  id: number;
  name: string;
  character?: string;
  role?: string;
  profile_path?: string;
}

interface CastSectionProps {
  cast: CastMember[];
  crew: CastMember[];
}

export const CastSection: React.FC<CastSectionProps> = ({ cast, crew }) => {
  const director = crew.find(member => member.role === 'Director') || crew[0];
  const mainCast = cast.slice(0, 6);

  const getImageUrl = (path?: string) => {
    if (path) {
      return `https://image.tmdb.org/t/p/w185${path}`;
    }
    return 'https://via.placeholder.com/185x278/333/fff?text=No+Image';
  };

  const renderCastMember = (member: CastMember, index: number) => (
    <TouchableOpacity key={index} style={styles.castItem}>
      <Image 
        source={{ uri: getImageUrl(member.profile_path) }}
        style={styles.castImage}
        defaultSource={{ uri: 'https://via.placeholder.com/80x80/333/fff?text=?' }}
      />
      <Text style={styles.castName} numberOfLines={1}>
        {member.name}
      </Text>
      <Text style={styles.castCharacter} numberOfLines={1}>
        {member.character || member.role || 'Actor'}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Cast & Crew</Text>
      
      {/* Director Section */}
      {director && (
        <View style={styles.directorSection}>
          <Text style={styles.directorTitle}>Director</Text>
          <View style={styles.directorInfo}>
            <Image 
              source={{ uri: getImageUrl(director.profile_path) }}
              style={styles.directorImage}
              defaultSource={{ uri: 'https://via.placeholder.com/60x60/333/fff?text=?' }}
            />
            <View style={styles.directorDetails}>
              <Text style={styles.directorName}>{director.name}</Text>
              <Text style={styles.directorRole}>Director</Text>
            </View>
          </View>
        </View>
      )}

      {/* Cast Section */}
      <View style={styles.castSection}>
        <View style={styles.castHeader}>
          <Text style={styles.castTitle}>Main Cast</Text>
          <TouchableOpacity style={styles.viewAllButton}>
            <Text style={styles.viewAllText}>View All</Text>
            <Ionicons name="chevron-forward" size={16} color="#00D4AA" />
          </TouchableOpacity>
        </View>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.castScroll}
          contentContainerStyle={styles.castScrollContent}
        >
          {mainCast.map((member, index) => renderCastMember(member, index))}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  directorSection: {
    marginBottom: 24,
  },
  directorTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  directorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  directorImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
    backgroundColor: '#333',
  },
  directorDetails: {
    flex: 1,
  },
  directorName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  directorRole: {
    color: '#8A9BAE',
    fontSize: 14,
  },
  castSection: {
    marginTop: 8,
  },
  castHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  castTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    color: '#00D4AA',
    fontSize: 14,
    fontWeight: '500',
  },
  castScroll: {
    marginHorizontal: -16,
  },
  castScrollContent: {
    paddingHorizontal: 16,
    gap: 16,
  },
  castItem: {
    width: 90,
    alignItems: 'center',
  },
  castImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 8,
    backgroundColor: '#333',
  },
  castName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 4,
  },
  castCharacter: {
    color: '#8A9BAE',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default CastSection;
