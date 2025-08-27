const API_KEY = 'eea9faee189b5c85715234b6a2419555';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export enum TMDBMovieType {
  POPULAR = 'popular',
  NOW_PLAYING = 'now_playing',
  TOP_RATED = 'top_rated',
  UPCOMING = 'upcoming'
}

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
  popularity: number;
  adult: boolean;
  original_language: string;
  original_title: string;
  video: boolean;
  vote_count: number;
}

export interface TMDBResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface VideoResult {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  published_at: string;
}

export interface VideoResponse {
  id: number;
  results: VideoResult[];
}

class TMDBService {
  private headers = {
    'Authorization': `Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJlZWE5ZmFlZTE4OWI1Yzg1NzE1MjM0YjZhMjQxOTU1NSIsIm5iZiI6MTcyMTY1ODc0Mi4zODYsInN1YiI6IjY2OWU2ZDc2MzVlY2U0NmU1ZjdkMjZhYyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.y5v-71AANf6EeZ9M-CwusdWW5iqbMni0RBxkxFTO0Sw`,
    'Content-Type': 'application/json;charset=utf-8'
  };

  // Lấy phim phổ biến
  async getPopularMovies(page: number = 1): Promise<TMDBResponse> {
    try {
      const response = await fetch(`${BASE_URL}/movie/popular?page=${page}`, {
        method: 'GET',
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching popular movies:', error);
      throw error;
    }
  }

  // Lấy phim đang chiếu
  async getNowPlayingMovies(page: number = 1): Promise<TMDBResponse> {
    try {
      const response = await fetch(`${BASE_URL}/movie/now_playing?page=${page}`, {
        method: 'GET',
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching now playing movies:', error);
      throw error;
    }
  }

  // Lấy phim sắp chiếu
  async getUpcomingMovies(page: number = 1): Promise<TMDBResponse> {
    try {
      const response = await fetch(`${BASE_URL}/movie/upcoming?page=${page}`, {
        method: 'GET',
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching upcoming movies:', error);
      throw error;
    }
  }

  // Lấy phim top rated
  async getTopRatedMovies(page: number = 1): Promise<TMDBResponse> {
    try {
      const response = await fetch(`${BASE_URL}/movie/top_rated?page=${page}`, {
        method: 'GET',
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching top rated movies:', error);
      throw error;
    }
  }

  // Lấy thể loại phim
  async getGenres(): Promise<{ genres: Genre[] }> {
    try {
      const response = await fetch(`${BASE_URL}/genre/movie/list`, {
        method: 'GET',
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching genres:', error);
      throw error;
    }
  }

  // Lấy phim theo loại
  async getMoviesByType(type: TMDBMovieType, page: number = 1): Promise<TMDBResponse> {
    switch (type) {
      case TMDBMovieType.POPULAR:
        return this.getPopularMovies(page);
      case TMDBMovieType.NOW_PLAYING:
        return this.getNowPlayingMovies(page);
      case TMDBMovieType.TOP_RATED:
        return this.getTopRatedMovies(page);
      case TMDBMovieType.UPCOMING:
        return this.getUpcomingMovies(page);
      default:
        return this.getPopularMovies(page);
    }
  }

  // Tìm kiếm phim
  async searchMovies(query: string, page: number = 1): Promise<TMDBResponse> {
    try {
      const response = await fetch(`${BASE_URL}/search/movie?query=${encodeURIComponent(query)}&page=${page}`, {
        method: 'GET',
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error searching movies:', error);
      throw error;
    }
  }

  // Utility functions để tạo URL hình ảnh
  getPosterUrl(posterPath: string, size: string = 'w500'): string {
    return posterPath ? `${IMAGE_BASE_URL}/${size}${posterPath}` : '';
  }

  // Lấy chi tiết phim
  async getMovieDetails(movieId: number): Promise<Movie> {
    try {
      const response = await fetch(`${BASE_URL}/movie/${movieId}`, {
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const movie = await response.json();
      return movie;
    } catch (error) {
      console.error('Error fetching movie details:', error);
      throw error;
    }
  }

  // Lấy phim tương tự
  async getSimilarMovies(movieId: number, page: number = 1): Promise<TMDBResponse> {
    try {
      const response = await fetch(`${BASE_URL}/movie/${movieId}/similar?page=${page}`, {
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching similar movies:', error);
      // Return dummy data if API fails
      return {
        page: 1,
        results: [],
        total_pages: 1,
        total_results: 0
      };
    }
  }

  // Lấy video trailer của phim
  async getMovieVideos(movieId: number): Promise<VideoResponse> {
    try {
      const response = await fetch(`${BASE_URL}/movie/${movieId}/videos`, {
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching movie videos:', error);
      // Return empty data if API fails
      return {
        id: movieId,
        results: []
      };
    }
  }

  // Lấy URL trailer YouTube đầu tiên
  getTrailerUrl(videos: VideoResult[]): string {
    const trailer = videos.find(video => 
      video.site === 'YouTube' && 
      (video.type === 'Trailer' || video.type === 'Teaser') &&
      video.official
    );
    
    if (trailer) {
      return `https://www.youtube.com/watch?v=${trailer.key}`;
    }
    
    // Fallback to any YouTube video
    const anyYouTubeVideo = videos.find(video => video.site === 'YouTube');
    if (anyYouTubeVideo) {
      return `https://www.youtube.com/watch?v=${anyYouTubeVideo.key}`;
    }
    
    // Return sample video as fallback
    return 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
  }

  getBackdropUrl(backdropPath: string, size: string = 'w1280'): string {
    return backdropPath ? `${IMAGE_BASE_URL}/${size}${backdropPath}` : '';
  }

  // Format thể loại phim thành tags
  formatGenresToTags(genreIds: number[], allGenres: Genre[]): string[] {
    return genreIds
      .map(id => allGenres.find(genre => genre.id === id)?.name)
      .filter(Boolean)
      .slice(0, 3) as string[]; // Chỉ lấy 3 thể loại đầu
  }

  // Format rating thành tag
  getRatingTag(voteAverage: number): string {
    if (voteAverage >= 8) return 'TOP 10';
    if (voteAverage >= 7) return 'High Rating';
    if (voteAverage >= 6) return 'Good';
    return '';
  }

  // Kiểm tra phim mới (trong vòng 30 ngày)
  isNewMovie(releaseDate: string): boolean {
    const release = new Date(releaseDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - release.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
  }
}

export default new TMDBService();