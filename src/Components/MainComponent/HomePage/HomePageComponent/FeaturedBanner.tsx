import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { height } = Dimensions.get('window');

export const FeaturedBanner = () => {
  return (
    <View style={styles.bannerContainer}>
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=1200&fit=crop' }}
        style={styles.banner}
        resizeMode="cover"
      >
        <LinearGradient
          colors={[
            'rgba(13, 27, 42, 0.1)',
            'rgba(27, 38, 59, 0.3)',
            'rgba(42, 65, 88, 0.5)',
            'rgba(13, 27, 42, 0.8)',
            'rgba(81, 30, 30, 0.9)'
          ]}
          locations={[0, 0.2, 0.4, 0.7, 1]}
          style={styles.bannerGradient}
        >
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>HEMJIRA</Text>
            <View style={styles.bannerTags}>
              <View style={[styles.tag, styles.limitedFreeTag]}>
                <Text style={styles.tagText}>Limited free</Text>
              </View>
              <View style={[styles.tag, styles.topTag]}>
                <Text style={styles.tagText}>TOP 10</Text>
              </View>
              <View style={[styles.tag, styles.popularityTag]}>
                <Text style={styles.tagText}>High Popularity</Text>
              </View>
              <View style={[styles.tag, styles.exclusiveTag]}>
                <Text style={styles.tagText}>iQIYI Only</Text>
              </View>
            </View>
            <Text style={styles.bannerDescription}>
              A story entwined with past lives, love, and vengean...
            </Text>
            <TouchableOpacity style={styles.playButton}>
              <LinearGradient
                colors={['#00D4AA', '#00B894', '#00A085']}
                style={styles.playButtonGradient}
              >
                <Ionicons name="play" size={28} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    height: height * 0.85,
    marginTop: -120, // Đẩy banner lên để bao phủ header và navigation
    marginBottom: 24,
    position: 'relative',
  },
  banner: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  bannerGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 60,
    paddingTop: 120, // Tạo khoảng trống cho header và navigation
  },
  bannerContent: {
    alignItems: 'flex-start',
  },
  bannerTitle: {
    fontSize: 40,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    letterSpacing: 2,
  },
  bannerTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 8,
  },
  tag: {
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  limitedFreeTag: {
    backgroundColor: 'rgba(0, 212, 170, 0.9)',
  },
  topTag: {
    backgroundColor: 'rgba(255, 107, 53, 0.9)',
  },
  popularityTag: {
    backgroundColor: 'rgba(116, 185, 255, 0.9)',
  },
  exclusiveTag: {
    backgroundColor: 'rgba(0, 212, 170, 0.9)',
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  bannerDescription: {
    color: '#E2E8F0',
    fontSize: 16,
    marginBottom: 24,
    maxWidth: '85%',
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  playButton: {
    position: 'absolute',
    bottom: -30,
    right: 20,
    borderRadius: 35,
    overflow: 'hidden',
    shadowColor: '#00D4AA',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  playButtonGradient: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default FeaturedBanner;
