import React from 'react';
import { View, StyleSheet } from 'react-native';
import { TMDBMovieRow } from './TMDBMovieRow';
import { TMDBMovieType, Movie } from '../../../../../services/TMDBService';

interface TMDBMovieRowsProps {
  onMoviePress?: (movie: Movie) => void;
}

export const TMDBMovieRows: React.FC<TMDBMovieRowsProps> = ({ onMoviePress }) => {
  return (
    <View style={styles.container}>
      <TMDBMovieRow 
        title="Popular Movies" 
        movieType={TMDBMovieType.POPULAR}
        onMoviePress={onMoviePress}
      />
      
      <TMDBMovieRow 
        title="Now Playing" 
        movieType={TMDBMovieType.NOW_PLAYING}
        onMoviePress={onMoviePress}
      />
      
      <TMDBMovieRow 
        title="Top Rated" 
        movieType={TMDBMovieType.TOP_RATED}
        onMoviePress={onMoviePress}
      />
      
      <TMDBMovieRow 
        title="Upcoming" 
        movieType={TMDBMovieType.UPCOMING}
        onMoviePress={onMoviePress}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 20,
  },
});

export default TMDBMovieRows;
