import TMDBService from '../../../../../services/TMDBService';
import AnimeServices from '../../../../../services/AnimeServices';

export interface SearchResult {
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
  // Raw data for navigation
  rawData?: any;
}

class SearchService {
  // Cache for search results
  private searchCache = new Map<string, { data: SearchResult[]; timestamp: number }>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  private getCachedResults(key: string): SearchResult[] | null {
    const cached = this.searchCache.get(key);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }
    this.searchCache.delete(key);
    return null;
  }

  private setCachedResults(key: string, data: SearchResult[]): void {
    this.searchCache.set(key, { data, timestamp: Date.now() });
  }

  // Search movies using TMDB API
  async searchMovies(query: string, page: number = 1): Promise<SearchResult[]> {
    const cacheKey = `movies_${query}_${page}`;
    const cached = this.getCachedResults(cacheKey);
    if (cached) {
      console.log(`Using cached movie search results for "${query}"`);
      return cached;
    }

    try {
      const response = await TMDBService.searchMovies(query, page);
      const results: SearchResult[] = response.results.map((movie: any) => ({
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        release_date: movie.release_date,
        vote_average: movie.vote_average,
        overview: movie.overview,
        type: 'movie' as const,
        rawData: movie,
      }));

      this.setCachedResults(cacheKey, results);
      console.log(`Fetched ${results.length} movie results for "${query}"`);
      return results;
    } catch (error) {
      console.error('Error searching movies:', error);
      return [];
    }
  }

  // Search anime using Anime API
  async searchAnime(query: string, page: number = 1): Promise<SearchResult[]> {
    const cacheKey = `anime_${query}_${page}`;
    const cached = this.getCachedResults(cacheKey);
    if (cached) {
      console.log(`Using cached anime search results for "${query}"`);
      return cached;
    }

    try {
      const animes = await AnimeServices.searchAnime(query, page);
      const results: SearchResult[] = animes.map(anime => ({
        id: anime.link_url,
        title: anime.title,
        thumbnail_url: anime.thumbnail_url,
        year: anime.year,
        description: anime.description,
        episode: anime.episode,
        genres: anime.genres,
        type: 'anime' as const,
        rawData: anime,
      }));

      this.setCachedResults(cacheKey, results);
      console.log(`Fetched ${results.length} anime results for "${query}"`);
      return results;
    } catch (error) {
      console.error('Error searching anime:', error);
      return [];
    }
  }

  // Universal search based on content type
  async search(query: string, contentType: 'movie' | 'anime' | 'all', page: number = 1): Promise<SearchResult[]> {
    console.log(`SearchService.search called with query: "${query}", contentType: "${contentType}", page: ${page}`);
    
    if (!query.trim()) {
      return [];
    }

    const searchQuery = query.trim();

    try {
      if (contentType === 'movie') {
        console.log('Calling searchMovies...');
        return await this.searchMovies(searchQuery, page);
      } else if (contentType === 'anime') {
        console.log('Calling searchAnime...');
        return await this.searchAnime(searchQuery, page);
      } else {
        // Search both if contentType is 'all'
        console.log('Calling both searchMovies and searchAnime...');
        const [movieResults, animeResults] = await Promise.all([
          this.searchMovies(searchQuery, page),
          this.searchAnime(searchQuery, page),
        ]);
        
        // Combine and sort by relevance (movies first, then anime)
        return [...movieResults, ...animeResults];
      }
    } catch (error) {
      console.error(`Error searching for "${searchQuery}":`, error);
      return [];
    }
  }

  // Get search suggestions (could be enhanced with trending/popular content)
  async getSearchSuggestions(contentType: 'movie' | 'anime'): Promise<string[]> {
    if (contentType === 'movie') {
      return [
        'Avengers',
        'Spider-Man',
        'Batman',
        'Star Wars',
        'Marvel',
        'Action',
        'Comedy',
        'Horror',
      ];
    } else {
      return [
        'One Piece',
        'Naruto',
        'Attack on Titan',
        'Demon Slayer',
        'Dragon Ball',
        'Your Name',
        'Studio Ghibli',
        'Action',
      ];
    }
  }

  // Clear search cache
  clearCache(): void {
    this.searchCache.clear();
    console.log('Search cache cleared');
  }

  // Get cache stats
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.searchCache.size,
      keys: Array.from(this.searchCache.keys()),
    };
  }
}

export default new SearchService();
