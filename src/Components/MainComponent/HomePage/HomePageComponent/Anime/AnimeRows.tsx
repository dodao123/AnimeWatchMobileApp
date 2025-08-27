import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AnimeRow } from './AnimeRow';
import { AnimeItem } from '../../../../../services/AnimeServices';

interface AnimeRowsProps {
  onAnimePress?: (anime: AnimeItem) => void;
}

export const AnimeRows: React.FC<AnimeRowsProps> = ({ onAnimePress }) => {
  return (
    <View style={styles.container}>
      <AnimeRow 
        title="Trending Anime" 
        animeType="trending"
        onAnimePress={onAnimePress}
      />
      
      <AnimeRow 
        title="New Episodes" 
        animeType="new"
        page={1}
        onAnimePress={onAnimePress}
      />
      
      <AnimeRow 
        title="Recently Added" 
        animeType="new"
        page={2}
        onAnimePress={onAnimePress}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },
});

export default AnimeRows;