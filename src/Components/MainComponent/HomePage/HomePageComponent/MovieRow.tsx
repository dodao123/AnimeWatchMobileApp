import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { MovieCard } from './MovieCard';

export const MovieRow = () => {
  const movies = [
    {
      title: 'Shadow Love',
      subtitle: '(Vietnamese ver.)\nNew Episode',
      imageUri: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=300',
      tags: ['TOP 10', 'Vietnamese Ver.']
    },
    {
      title: 'A Forbidden Marriage',
      subtitle: 'New Episode',
      imageUri: 'https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=300',
      tags: ['4K'],
      isNew: true
    },
    {
      title: 'Harmony Secret',
      subtitle: 'Updated to 5',
      imageUri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
      tags: ['Limited free']
    }
  ];

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.movieRow}>
      {movies.map((movie, index) => (
        <MovieCard key={index} {...movie} />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  movieRow: {
    marginBottom: 20,
  },
});

export default MovieRow;
