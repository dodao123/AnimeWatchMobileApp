const ANIME_API_BASE = 'https://animeapi.skin';
const ANIME_EMBED_BASE = 'https://2anime.xyz/embed';

export interface AnimeItem {
  title: string;
  title_jp: string;
  episode: string;
  year: string;
  genres: string;
  link_url: string;
  embed_url: string;
  thumbnail_url: string;
  description: string;
}

export interface AnimeEpisode {
  title: string;
  episode: string;
  link_url: string;
  embed_url: string;
  thumbnail_url: string;
}

// Cache interface
interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

class AnimeServices {
  private cache: Map<string, CacheItem<any>> = new Map();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 phút cache

  // Utility method để kiểm tra cache
  private getCachedData<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() < cached.expiry) {
      return cached.data;
    }
    // Xóa cache hết hạn
    if (cached) {
      this.cache.delete(key);
    }
    return null;
  }

  // Utility method để lưu cache
  private setCachedData<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiry: Date.now() + this.CACHE_DURATION
    });
  }

  // Lấy anime trending/popular
  async getTrendingAnime(): Promise<AnimeItem[]> {
    const cacheKey = 'trending_anime';
    
    // Kiểm tra cache trước
    const cachedData = this.getCachedData<AnimeItem[]>(cacheKey);
    if (cachedData) {
      console.log('Using cached trending anime data');
      return cachedData;
    }

    try {
      const response = await fetch(`${ANIME_API_BASE}/trending`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Lưu vào cache
      this.setCachedData(cacheKey, data);
      console.log('Fetched and cached trending anime data');
      
      return data;
    } catch (error) {
      console.error('Error fetching trending anime:', error);
      // Return dummy data if API fails
      const dummyData = this.getDummyAnimeData();
      this.setCachedData(cacheKey, dummyData);
      return dummyData;
    }
  }

  // Lấy anime mới theo page
  async getNewAnime(page: number = 1): Promise<AnimeItem[]> {
    const cacheKey = `new_anime_page_${page}`;
    
    // Kiểm tra cache trước
    const cachedData = this.getCachedData<AnimeItem[]>(cacheKey);
    if (cachedData) {
      console.log(`Using cached new anime data for page ${page}`);
      return cachedData;
    }

    try {
      const response = await fetch(`${ANIME_API_BASE}/new?page=${page}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Lưu vào cache
      this.setCachedData(cacheKey, data);
      console.log(`Fetched and cached new anime data for page ${page}`);
      
      return data;
    } catch (error) {
      console.error('Error fetching new anime:', error);
      // Return dummy data if API fails
      const dummyData = this.getDummyAnimeData();
      this.setCachedData(cacheKey, dummyData);
      return dummyData;
    }
  }

  // Tìm kiếm anime
  async searchAnime(query: string, page: number = 1): Promise<AnimeItem[]> {
    const cacheKey = `search_anime_${query}_page_${page}`;
    
    // Kiểm tra cache trước
    const cachedData = this.getCachedData<AnimeItem[]>(cacheKey);
    if (cachedData) {
      console.log(`Using cached search data for "${query}" page ${page}`);
      return cachedData;
    }

    try {
      const response = await fetch(`${ANIME_API_BASE}/search?q=${encodeURIComponent(query)}&page=${page}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Lưu vào cache
      this.setCachedData(cacheKey, data);
      console.log(`Fetched and cached search data for "${query}" page ${page}`);
      
      return data;
    } catch (error) {
      console.error('Error searching anime:', error);
      return [];
    }
  }

  // Lấy episodes của anime
  async getAnimeEpisodes(title: string): Promise<AnimeEpisode[]> {
    const cacheKey = `anime_episodes_${title}`;
    
    // Kiểm tra cache trước
    const cachedData = this.getCachedData<AnimeEpisode[]>(cacheKey);
    if (cachedData) {
      console.log(`Using cached episodes data for "${title}"`);
      return cachedData;
    }

    try {
      const response = await fetch(`${ANIME_API_BASE}/episodes?title=${encodeURIComponent(title)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Lưu vào cache
      this.setCachedData(cacheKey, data);
      console.log(`Fetched and cached episodes data for "${title}"`);
      
      return data;
    } catch (error) {
      console.error('Error fetching anime episodes:', error);
      return [];
    }
  }

  // Tạo embed URL cho anime episode
  getEmbedUrl(title: string, episode: number): string {
    const formattedTitle = title.toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-');
    
    return `${ANIME_EMBED_BASE}/${formattedTitle}-episode-${episode}`;
  }

  // Format genres thành array
  formatGenres(genres: string): string[] {
    return genres.split(',').map(genre => genre.trim());
  }

  // Kiểm tra anime mới (năm hiện tại)
  isNewAnime(year: string): boolean {
    const currentYear = new Date().getFullYear();
    return parseInt(year) === currentYear;
  }

  // Dummy data cho trường hợp API fail
  private getDummyAnimeData(): AnimeItem[] {
    return [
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
        description: "Humanity fights for survival against giant humanoid Titans that have brought civilization to the brink of extinction."
      },
      {
        title: "Demon Slayer",
        title_jp: "Kimetsu no Yaiba",
        episode: "44",
        year: "2024",
        genres: "Action, Supernatural, Historical",
        link_url: "demon-slayer-episode-44",
        embed_url: "https://2anime.xyz/embed/demon-slayer-episode-44",
        thumbnail_url: "https://cdn.myanimelist.net/images/anime/1286/99889.jpg",
        description: "A young boy becomes a demon slayer to save his sister and avenge his family."
      }
    ];
  }

  // Clear cache methods
  clearCache(): void {
    this.cache.clear();
    console.log('Anime cache cleared');
  }

  clearCacheByKey(key: string): void {
    this.cache.delete(key);
    console.log(`Cache cleared for key: ${key}`);
  }

  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

export default new AnimeServices();