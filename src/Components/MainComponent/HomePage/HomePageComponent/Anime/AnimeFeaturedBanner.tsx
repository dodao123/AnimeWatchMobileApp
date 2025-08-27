import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AnimeServices, { AnimeItem } from '../../../../../services/AnimeServices';

const { width, height } = Dimensions.get('window');

interface AnimeFeaturedBannerProps {
  onAnimePress?: (anime: AnimeItem) => void;
}

export const AnimeFeaturedBanner: React.FC<AnimeFeaturedBannerProps> = ({ onAnimePress }) => {
  const [featuredAnime, setFeaturedAnime] = useState<AnimeItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const scrollViewRef = useRef<ScrollView>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const fetchFeaturedAnime = async () => {
      try {
        const trendingAnime = await AnimeServices.getTrendingAnime();
        if (trendingAnime.length > 0) {
          // Lấy 5 anime đầu tiên làm featured
          setFeaturedAnime(trendingAnime.slice(0, 5));
        }
      } catch (error) {
        console.error('Error fetching featured anime:', error);
        // Set dummy featured anime if API fails
        setFeaturedAnime([
          {
            title: "One Piece",
            title_jp: "One Piece",
            episode: "1100",
            year: "2025",
            genres: "Action, Adventure, Shounen",
            link_url: "one-piece-episode-1100",
            embed_url: "https://2anime.xyz/embed/one-piece-episode-1100",
            thumbnail_url: "https://cdn.myanimelist.net/images/anime/6/73245.jpg",
            description: "Follows the adventures of Monkey D. Luffy and his crew as they search for the legendary One Piece treasure."
          },
          {
            title: "Attack on Titan",
            title_jp: "Shingeki no Kyojin",
            episode: "75",
            year: "2024",
            genres: "Action, Drama, Fantasy",
            link_url: "attack-on-titan-episode-75",
            embed_url: "https://2anime.xyz/embed/attack-on-titan-episode-75",
            thumbnail_url: "https://cdn.myanimelist.net/images/anime/10/47347.jpg",
            description: "Humanity fights for survival against giant humanoid Titans."
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedAnime();
  }, []);

  // Auto scroll effect
  useEffect(() => {
    if (featuredAnime.length > 1) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prevIndex) => {
          const nextIndex = (prevIndex + 1) % featuredAnime.length;
          scrollViewRef.current?.scrollTo({
            x: nextIndex * width,
            animated: true,
          });
          return nextIndex;
        });
      }, 4000); // Chuyển đổi mỗi 4 giây

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [featuredAnime.length]);

  const handlePlayPress = () => {
    if (featuredAnime[currentIndex] && onAnimePress) {
      onAnimePress(featuredAnime[currentIndex]);
    }
  };

  const handleScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(scrollPosition / width);
    setCurrentIndex(newIndex);
  };

  if (loading || !featuredAnime) {
    return (
      <View style={styles.bannerContainer}>
        <LinearGradient
          colors={['#0D1B2A', '#1B263B', '#2A4158', '#0D1B2A']}
          style={styles.loadingBanner}
        >
          <Text style={styles.loadingText}>Loading featured anime...</Text>
        </LinearGradient>
      </View>
    );
  }

  if (featuredAnime.length === 0) {
    return null;
  }

  return (
    <View style={styles.bannerContainer}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        style={styles.scrollView}
      >
        {featuredAnime.map((anime, index) => {
          const genres = anime.genres.split(',').map((g: string) => g.trim());
          const isNew = parseInt(anime.year) === new Date().getFullYear();
          
          return (
            <View key={index} style={styles.bannerSlide}>
              <ImageBackground
                source={{ uri: anime.thumbnail_url || 'https://cdn.myanimelist.net/images/anime/6/73245.jpg' }}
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
                    <Text style={styles.bannerTitle}>{anime.title.toUpperCase()}</Text>
                    <View style={styles.bannerTags}>
                      <View style={[styles.tag, styles.episodeTag]}>
                        <Text style={styles.tagText}>EP {anime.episode}</Text>
                      </View>
                      {isNew && (
                        <View style={[styles.tag, styles.newTag]}>
                          <Text style={styles.tagText}>NEW</Text>
                        </View>
                      )}
                      {genres.slice(0, 2).map((genre: string, genreIndex: number) => (
                        <View key={genreIndex} style={[styles.tag, 
                          genre === 'Action' ? styles.actionTag :
                          genre === 'Adventure' ? styles.adventureTag :
                          genre === 'Shounen' ? styles.shounenTag :
                          genre === 'Drama' ? styles.dramaTag :
                          styles.defaultTag
                        ]}>
                          <Text style={styles.tagText}>{genre}</Text>
                        </View>
                      ))}
                      <View style={[styles.tag, styles.animeTag]}>
                        <Text style={styles.tagText}>ANIME</Text>
                      </View>
                    </View>
                    <Text style={styles.bannerSubtitle}>{anime.title_jp}</Text>
                    <Text style={styles.bannerDescription} numberOfLines={3}>
                      {anime.description}
                    </Text>
                  </View>
                </LinearGradient>
              </ImageBackground>
            </View>
          );
        })}
      </ScrollView>
      
      {/* Fixed Play Button */}
      <TouchableOpacity style={styles.playButton} onPress={handlePlayPress}>
        <LinearGradient
          colors={['#FF6B35', '#FF8E53', '#FFA76B']}
          style={styles.playButtonGradient}
        >
          <Ionicons name="play" size={28} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
      
      {/* Dots indicator */}
      <View style={styles.dotsContainer}>
        {featuredAnime.map((_, index) => (
          <View 
            key={index} 
            style={[
              styles.dot,
              currentIndex === index ? styles.activeDot : styles.inactiveDot
            ]} 
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    height: height * 0.85,
    marginTop: -120,
    marginBottom: 24,
    position: 'relative',
  },
  banner: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  loadingBanner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#8A9BAE',
    fontSize: 16,
    fontStyle: 'italic',
  },
  bannerGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 60,
    paddingTop: 120,
  },
  bannerContent: {
    alignItems: 'flex-start',
  },
  bannerTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    letterSpacing: 1.5,
  },
  bannerSubtitle: {
    fontSize: 16,
    color: '#FFB347',
    marginBottom: 12,
    fontStyle: 'italic',
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bannerTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 8,
  },
  tag: {
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  episodeTag: {
    backgroundColor: 'rgba(0, 212, 170, 0.9)',
  },
  newTag: {
    backgroundColor: 'rgba(255, 71, 87, 0.9)',
  },
  actionTag: {
    backgroundColor: 'rgba(231, 76, 60, 0.9)',
  },
  adventureTag: {
    backgroundColor: 'rgba(52, 152, 219, 0.9)',
  },
  shounenTag: {
    backgroundColor: 'rgba(241, 196, 15, 0.9)',
  },
  dramaTag: {
    backgroundColor: 'rgba(155, 89, 182, 0.9)',
  },
  animeTag: {
    backgroundColor: 'rgba(255, 107, 53, 0.9)',
  },
  defaultTag: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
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
    fontSize: 15,
    marginBottom: 24,
    maxWidth: '85%',
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  playButton: {
    position: 'absolute',
    bottom: 80,
    right: 30,
    borderRadius: 35,
    overflow: 'hidden',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
    zIndex: 10,
  },
  playButtonGradient: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  bannerSlide: {
    width: width,
    height: '100%',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activeDot: {
    backgroundColor: '#FF6B35',
  },
  inactiveDot: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
});

export default AnimeFeaturedBanner;
