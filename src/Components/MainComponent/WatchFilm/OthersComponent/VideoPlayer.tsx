import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
  BackHandler,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { WebView } from 'react-native-webview';
import { Movie } from '../../../../services/TMDBService';

const { height } = Dimensions.get('window');

interface VideoPlayerProps {
  movie: Movie;
  onBack: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ movie, onBack }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [volume, setVolume] = useState(1.0);
  const [rate, setRate] = useState(1.0);
  const [showSettings, setShowSettings] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [embedUrl, setEmbedUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [useWebView, setUseWebView] = useState(false);
  const videoRef = useRef<Video>(null);
  const webViewRef = useRef<WebView>(null);

  // Extract anime_embed_url for dependency checking
  const animeEmbedUrl = (movie as any)?.anime_embed_url;

  // Tạo embed URL từ các nguồn streaming đáng tin cậy
  const createEmbedUrl = (tmdbId: number): string => {
    // Kiểm tra TMDB ID hợp lệ
    if (!tmdbId || isNaN(tmdbId) || tmdbId <= 0) {
      console.warn('Invalid TMDB ID:', tmdbId);
      return '';
    }
    
    // Danh sách các nguồn streaming đáng tin cậy theo thứ tự ưu tiên
    const streamingSources = [
      `https://www.2embed.cc/embed/${tmdbId}`,
      `https://embed.smashystream.com/playere.php?tmdb=${tmdbId}`,
      `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1`,
      `https://vidsrc.to/embed/movie/${tmdbId}`,
      `https://autoembed.cc/embed/movie/${tmdbId}`,
      `https://www.2embed.to/embed/tmdb/movie?id=${tmdbId}`,
      `https://embedplay.net/tmdb/movie/${tmdbId}`
    ];
    
    // Trả về nguồn đầu tiên, HTML sẽ có retry logic
    return streamingSources[0];
  };

  // Danh sách video mẫu dựa trên thể loại phim
  const getSampleVideoByGenre = (genreIds: number[] = []): string => {
    const sampleVideos = {
      action: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      adventure: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      animation: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      comedy: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      drama: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      horror: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
      romance: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
      scifi: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
      thriller: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      default: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    };

    // Mapping TMDB genre IDs to our categories
    const genreMapping: { [key: number]: keyof typeof sampleVideos } = {
      28: 'action',     // Action
      12: 'adventure',  // Adventure  
      16: 'animation',  // Animation
      35: 'comedy',     // Comedy
      18: 'drama',      // Drama
      27: 'horror',     // Horror
      10749: 'romance', // Romance
      878: 'scifi',     // Science Fiction
      53: 'thriller',   // Thriller
      14: 'scifi',      // Fantasy → Science Fiction
      9648: 'thriller', // Mystery → Thriller
      10752: 'action',  // War → Action
    };

    // Kiểm tra an toàn nếu genreIds không tồn tại hoặc rỗng
    if (!genreIds || genreIds.length === 0) {
      return sampleVideos.default;
    }

    for (const genreId of genreIds) {
      if (genreMapping[genreId]) {
        return sampleVideos[genreMapping[genreId]];
      }
    }

    return sampleVideos.default;
  };

  // Load video dựa trên phim được chọn
  useEffect(() => {
    // BackHandler để ngăn thoát app không mong muốn khi đang xem video
    const backAction = () => {
      console.log('🔙 Back button pressed in VideoPlayer');
      if (useWebView && webViewRef.current) {
        // Nếu đang dùng WebView, thử go back trong WebView trước
        webViewRef.current.goBack();
        return true; // Prevent default back action
      }
      // Nếu không, cho phép back action bình thường (về HomePage)
      onBack();
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    const loadVideo = async () => {
      setIsLoading(true);
      try {
        // Kiểm tra an toàn cho movie object
        if (!movie || !movie.id) {
          console.error('Movie object is invalid:', movie);
          setVideoUrl(getSampleVideoByGenre([]));
          setUseWebView(false);
          setIsLoading(false);
          return;
        }

        console.log(`Loading video for: ${movie.title} (ID: ${movie.id})`);

        // Kiểm tra nếu đây là anime (có anime_embed_url)
        if (animeEmbedUrl) {
          console.log('Loading anime embed:', animeEmbedUrl);
          console.log('Current episode from URL:', animeEmbedUrl);
          
          // Tạo HTML content với iframe cho anime - chặn quảng cáo mạnh hơn
          const animeHtml = `
            <!DOCTYPE html>
            <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
              <style>
                body { 
                  margin: 0; 
                  padding: 0; 
                  background: #000; 
                  overflow: hidden;
                  font-family: Arial, sans-serif;
                  border: none;
                  outline: none;
                }
                iframe { 
                  width: 100vw; 
                  height: 100vh; 
                  border: none; 
                  display: block;
                  margin: 0;
                  padding: 0;
                  outline: none;
                }
                * {
                  border: none !important;
                  outline: none !important;
                  box-shadow: none !important;
                }
                .loading {
                  position: fixed;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                  color: white;
                  text-align: center;
                  z-index: 1000;
                  border: none;
                }
                .error {
                  position: fixed;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                  color: #ff6b6b;
                  text-align: center;
                  z-index: 1000;
                  padding: 20px;
                  display: none;
                  border: none;
                }
                .retry-btn {
                  background: #4CAF50;
                  color: white;
                  border: none;
                  padding: 10px 20px;
                  margin-top: 10px;
                  border-radius: 5px;
                  cursor: pointer;
                  outline: none;
                }
                /* Hide all potential ad elements and borders */
                .ad, .ads, .advertisement, .popup, .overlay, .banner,
                [id*="ad"], [class*="ad"], [class*="popup"], [id*="popup"],
                [class*="overlay"], [data-ad], .sponsored, .promo {
                  display: none !important;
                  visibility: hidden !important;
                  opacity: 0 !important;
                  height: 0 !important;
                  width: 0 !important;
                  border: none !important;
                }
              </style>
            </head>
            <body>
              <div class="loading" id="loading">
                <div>Loading anime episode...</div>
                <div style="font-size: 12px; margin-top: 10px;">Please wait</div>
              </div>
              
              <div class="error" id="error">
                <div>Episode unavailable</div>
                <div style="font-size: 12px; margin-top: 5px;">Please try another episode</div>
                <button class="retry-btn" onclick="retryLoad()">Retry</button>
              </div>
              
              <iframe 
                id="animeFrame"
                src="${animeEmbedUrl}" 
                width="100%" 
                height="100%" 
                frameborder="0" 
                scrolling="no" 
                allowfullscreen
                webkitallowfullscreen
                mozallowfullscreen
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture">
              </iframe>
              
              <script>
                // Aggressive ad blocking
                const blockedDomains = [
                  'googleads', 'doubleclick', 'adsystem', 'googlesyndication',
                  'amazon-adsystem', 'outbrain', 'taboola', 'mgid', 'revcontent',
                  'popads', 'exoclick', 'propellerads', 'popcash', 'adcash',
                  'hilltopads', 'juicyads', 'trafficfactory', 'adsterra', 'clickadu'
                ];
                
                // Block all popups and redirects immediately
                window.open = function() { return null; };
                window.alert = function() { return null; };
                window.confirm = function() { return true; };
                window.prompt = function() { return null; };
                
                // Block navigation
                Object.defineProperty(window, 'location', {
                  value: { ...window.location, 
                    replace: function() { return false; },
                    assign: function() { return false; }
                  },
                  writable: false
                });
                
                let hasLoaded = false;
                let loadTimeout;
                
                const iframe = document.getElementById('animeFrame');
                const loading = document.getElementById('loading');
                const error = document.getElementById('error');
                
                function showError() {
                  loading.style.display = 'none';
                  error.style.display = 'block';
                }
                
                function showLoading() {
                  loading.style.display = 'block';
                  error.style.display = 'none';
                }
                
                function hideAll() {
                  loading.style.display = 'none';
                  error.style.display = 'none';
                  hasLoaded = true;
                }
                
                function retryLoad() {
                  hasLoaded = false;
                  iframe.src = iframe.src + '?retry=' + Date.now();
                  showLoading();
                  startLoadTimeout();
                }
                
                function startLoadTimeout() {
                  clearTimeout(loadTimeout);
                  loadTimeout = setTimeout(function() {
                    if (!hasLoaded) {
                      console.log('Anime loading timeout');
                      showError();
                    }
                  }, 25000); // Increased timeout for anime
                }
                
                // Start timeout for initial load
                startLoadTimeout();
                
                // Listen for iframe load events
                iframe.onload = function() {
                  clearTimeout(loadTimeout);
                  setTimeout(function() {
                    if (!hasLoaded) {
                      hideAll();
                    }
                  }, 3000);
                };
                
                iframe.onerror = function() {
                  console.log('Anime iframe error');
                  clearTimeout(loadTimeout);
                  showError();
                };
                
                // Aggressive ad blocking for anime sites
                function removeAds() {
                  try {
                    // Remove all suspicious elements
                    const suspiciousSelectors = [
                      '.ad', '.ads', '.advertisement', '.popup', '.overlay', '.banner',
                      '[id*="ad"]', '[class*="ad"]', '[class*="popup"]', '[id*="popup"]',
                      'a[href*="ad"]', 'a[href*="popup"]', 'a[href*="redirect"]',
                      'div[style*="position: fixed"]', 'div[style*="z-index: 999"]',
                      '.download-btn', '.install-btn', '.get-app', '.close-ad'
                    ];
                    
                    suspiciousSelectors.forEach(selector => {
                      const elements = document.querySelectorAll(selector);
                      elements.forEach(el => {
                        if (el) {
                          el.style.display = 'none';
                          el.remove();
                        }
                      });
                    });
                    
                    // Remove suspicious iframes
                    const iframes = document.querySelectorAll('iframe:not(#animeFrame)');
                    iframes.forEach(frame => {
                      const src = frame.src || '';
                      if (blockedDomains.some(domain => src.includes(domain))) {
                        frame.remove();
                      }
                    });
                  } catch(e) {
                    console.log('Ad removal error:', e);
                  }
                }
                
                // Disable context menu and text selection
                document.addEventListener('contextmenu', function(e) {
                  e.preventDefault();
                  return false;
                });
                
                document.addEventListener('selectstart', function(e) {
                  e.preventDefault();
                  return false;
                });
                
                // Block all clicks except video controls
                document.addEventListener('click', function(e) {
                  const target = e.target;
                  if (target && target.tagName === 'A') {
                    const href = target.href || '';
                    if (href.startsWith('http') && !href.includes('video') && !href.includes('player')) {
                      e.preventDefault();
                      e.stopPropagation();
                      return false;
                    }
                  }
                }, true);
                
                // Continuous ad removal
                setInterval(removeAds, 1000);
                
                // Initial ad removal
                removeAds();
              </script>
            </body>
            </html>
          `;
          
          setEmbedUrl(`data:text/html;charset=utf-8,${encodeURIComponent(animeHtml)}`);
          setUseWebView(true);
          console.log('Using anime iframe streaming from 2anime.xyz without sandbox');
        } 
        // Nếu không phải anime, thử sử dụng vidsrc cho movies
        else {
          const vidsrcEmbedUrl = createEmbedUrl(movie.id);
          
          if (!vidsrcEmbedUrl) {
            console.log('Invalid movie ID, falling back to sample video');
            const sampleVideo = getSampleVideoByGenre(movie.genre_ids || []);
            setVideoUrl(sampleVideo);
            setUseWebView(false);
            setIsLoading(false);
            return;
          }
          
          console.log('Trying vidsrc embed:', vidsrcEmbedUrl);
          
          // Tạo HTML content với multiple fallback sources và chặn quảng cáo mạnh
          const movieHtml = `
            <!DOCTYPE html>
            <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
              <style>
                body { 
                  margin: 0; 
                  padding: 0; 
                  background: #000; 
                  overflow: hidden;
                  font-family: Arial, sans-serif;
                  border: none;
                  outline: none;
                }
                iframe { 
                  width: 100vw; 
                  height: 100vh; 
                  border: none; 
                  display: block;
                  margin: 0;
                  padding: 0;
                  outline: none;
                }
                * {
                  border: none !important;
                  outline: none !important;
                  box-shadow: none !important;
                }
                .loading {
                  position: fixed;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                  color: white;
                  text-align: center;
                  z-index: 1000;
                  border: none;
                }
                .error {
                  position: fixed;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                  color: #ff6b6b;
                  text-align: center;
                  z-index: 1000;
                  padding: 20px;
                  display: none;
                  border: none;
                }
                .retry-btn {
                  background: #4CAF50;
                  color: white;
                  border: none;
                  padding: 10px 20px;
                  margin-top: 10px;
                  border-radius: 5px;
                  cursor: pointer;
                  outline: none;
                }
                .source-info {
                  position: fixed;
                  top: 10px;
                  right: 10px;
                  background: rgba(0,0,0,0.7);
                  color: white;
                  padding: 5px 10px;
                  border-radius: 5px;
                  font-size: 12px;
                  z-index: 1001;
                  border: none;
                  outline: none;
                }
                /* Aggressive ad blocking styles */
                .ad, .ads, .advertisement, .popup, .overlay, .banner,
                [id*="ad"], [class*="ad"], [class*="popup"], [id*="popup"],
                [class*="overlay"], [data-ad], .sponsored, .promo,
                .download-btn, .install-btn, .get-app, .close-ad {
                  display: none !important;
                  visibility: hidden !important;
                  opacity: 0 !important;
                  height: 0 !important;
                  width: 0 !important;
                  position: absolute !important;
                  left: -9999px !important;
                  border: none !important;
                  outline: none !important;
                }
              </style>
            </head>
            <body>
              <div class="loading" id="loading">
                <div>Loading movie...</div>
                <div style="font-size: 12px; margin-top: 10px;">Trying sources...</div>
              </div>
              
              <div class="error" id="error">
                <div>All sources failed</div>
                <div style="font-size: 12px; margin-top: 5px;">Movie not available</div>
                <button class="retry-btn" onclick="retryLoad()">Retry</button>
              </div>
              
              <div class="source-info" id="sourceInfo">Source 1/9</div>
              
              <iframe 
                id="movieFrame"
                src="${vidsrcEmbedUrl}" 
                width="100%" 
                height="100%" 
                frameborder="0" 
                scrolling="no" 
                allowfullscreen
                webkitallowfullscreen
                mozallowfullscreen
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture">
              </iframe>
              
              <script>
                // Enhanced source list with more reliable providers
                const sources = [
                  'https://vidsrc.to/embed/movie/${movie.id}',
                  'https://www.2embed.cc/embed/${movie.id}',
                  'https://embed.smashystream.com/playere.php?tmdb=${movie.id}',
                  'https://multiembed.mov/?video_id=${movie.id}&tmdb=1',
                  'https://autoembed.cc/embed/movie/${movie.id}',
                  'https://www.2embed.to/embed/tmdb/movie?id=${movie.id}',
                  'https://embedplay.net/tmdb/movie/${movie.id}',
                  'https://moviesapi.club/movie/${movie.id}',
                  'https://dbgo.fun/embed/movie/${movie.id}'
                ];
                
                // Aggressive ad blocking immediately
                const blockedKeywords = [
                  'googleads', 'doubleclick', 'adsystem', 'googlesyndication',
                  'amazon-adsystem', 'outbrain', 'taboola', 'mgid', 'revcontent',
                  'popads', 'exoclick', 'propellerads', 'popcash', 'adcash',
                  'redirect', 'popup', 'download', 'install', 'casino', 'betting'
                ];
                
                // Block all navigation immediately
                window.open = function() { return null; };
                window.alert = function() { return null; };
                window.confirm = function() { return true; };
                window.prompt = function() { return null; };
                
                // Override location to prevent redirects
                Object.defineProperty(window, 'location', {
                  value: { ...window.location,
                    replace: function() { return false; },
                    assign: function() { return false; },
                    href: window.location.href
                  },
                  writable: false
                });
                
                let currentSourceIndex = 0;
                let loadTimeout;
                let hasLoaded = false;
                let retryCount = 0;
                
                const iframe = document.getElementById('movieFrame');
                const loading = document.getElementById('loading');
                const error = document.getElementById('error');
                const sourceInfo = document.getElementById('sourceInfo');
                
                function updateSourceInfo() {
                  sourceInfo.textContent = \`Source \${currentSourceIndex + 1}/\${sources.length}\`;
                }
                
                function showError() {
                  loading.style.display = 'none';
                  error.style.display = 'block';
                  sourceInfo.style.display = 'none';
                }
                
                function showLoading() {
                  loading.style.display = 'block';
                  error.style.display = 'none';
                  sourceInfo.style.display = 'block';
                  updateSourceInfo();
                }
                
                function hideAll() {
                  loading.style.display = 'none';
                  error.style.display = 'none';
                  hasLoaded = true;
                  sourceInfo.style.display = 'block';
                  sourceInfo.textContent = \`Playing: Source \${currentSourceIndex + 1}\`;
                }
                
                function tryNextSource() {
                  if (currentSourceIndex < sources.length - 1) {
                    currentSourceIndex++;
                    console.log('Trying source ' + (currentSourceIndex + 1) + ':', sources[currentSourceIndex]);
                    iframe.src = sources[currentSourceIndex];
                    showLoading();
                    startLoadTimeout();
                  } else {
                    console.log('All sources failed');
                    showError();
                  }
                }
                
                function startLoadTimeout() {
                  clearTimeout(loadTimeout);
                  loadTimeout = setTimeout(function() {
                    if (!hasLoaded) {
                      console.log('Source timeout, trying next...');
                      tryNextSource();
                    }
                  }, 8000); // Faster switching - 8 seconds
                }
                
                function retryLoad() {
                  currentSourceIndex = 0;
                  hasLoaded = false;
                  retryCount++;
                  iframe.src = sources[0] + '?retry=' + retryCount;
                  showLoading();
                  startLoadTimeout();
                }
                
                // Aggressive ad removal function
                function removeAds() {
                  try {
                    // Remove all suspicious elements
                    const suspiciousSelectors = [
                      '.ad', '.ads', '.advertisement', '.popup', '.overlay', '.banner',
                      '[id*="ad"]', '[class*="ad"]', '[class*="popup"]', '[id*="popup"]',
                      'a[href*="ad"]', 'a[href*="popup"]', 'a[href*="redirect"]',
                      'div[style*="position: fixed"]', 'div[style*="z-index: 999"]',
                      '.download-btn', '.install-btn', '.get-app', '.close-ad',
                      '.sponsored', '.promo', '[data-ad]', '.adsbygoogle'
                    ];
                    
                    suspiciousSelectors.forEach(selector => {
                      const elements = document.querySelectorAll(selector);
                      elements.forEach(el => {
                        if (el && el !== iframe) {
                          el.style.display = 'none';
                          el.remove();
                        }
                      });
                    });
                    
                    // Remove suspicious iframes (except our main one)
                    const iframes = document.querySelectorAll('iframe:not(#movieFrame)');
                    iframes.forEach(frame => {
                      const src = frame.src || '';
                      if (blockedKeywords.some(keyword => src.includes(keyword))) {
                        frame.remove();
                      }
                    });
                  } catch(e) {
                    console.log('Ad removal error:', e);
                  }
                }
                
                // Start timeout for initial load
                startLoadTimeout();
                showLoading();
                
                // Listen for iframe load events
                iframe.onload = function() {
                  clearTimeout(loadTimeout);
                  
                  // Check for "media unavailable" message after load
                  setTimeout(function() {
                    // Try to detect error messages or ads
                    try {
                      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                      if (iframeDoc) {
                        const text = iframeDoc.body.innerText || iframeDoc.body.textContent || '';
                        const errorMessages = [
                          'unavailable', 'not found', 'error', 'blocked',
                          'media not available', 'video not found', 'content blocked'
                        ];
                        
                        if (errorMessages.some(msg => text.toLowerCase().includes(msg))) {
                          console.log('Detected error message, trying next source...');
                          tryNextSource();
                          return;
                        }
                      }
                    } catch (e) {
                      // Cross-origin restrictions - this is actually good
                      // It means the iframe is loading external content
                    }
                    
                    if (!hasLoaded) {
                      hideAll();
                    }
                  }, 5000); // Wait 5 seconds to check for errors
                };
                
                iframe.onerror = function() {
                  console.log('Iframe error, trying next source...');
                  clearTimeout(loadTimeout);
                  tryNextSource();
                };
                
                // Block all clicks except video controls
                document.addEventListener('click', function(e) {
                  const target = e.target;
                  if (target && target.tagName === 'A') {
                    const href = target.href || '';
                    if (href.startsWith('http') && !href.includes('video') && !href.includes('player')) {
                      e.preventDefault();
                      e.stopPropagation();
                      return false;
                    }
                  }
                }, true);
                
                // Disable context menu and text selection
                document.addEventListener('contextmenu', function(e) {
                  e.preventDefault();
                  return false;
                });
                
                document.addEventListener('selectstart', function(e) {
                  e.preventDefault();
                  return false;
                });
                
                // Continuous ad blocking and error detection
                setInterval(function() {
                  removeAds();
                  
                  // Check iframe for error messages (if accessible)
                  if (!hasLoaded) {
                    try {
                      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                      if (iframeDoc) {
                        const text = iframeDoc.body.innerText || iframeDoc.body.textContent || '';
                        if (text.toLowerCase().includes('unavailable') || 
                            text.toLowerCase().includes('not found') ||
                            text.toLowerCase().includes('this media is unavailable')) {
                          console.log('Detected "media unavailable", switching source...');
                          tryNextSource();
                        }
                      }
                    } catch (e) {
                      // Ignore cross-origin errors (this is expected)
                    }
                  }
                }, 2000);
                
                // Initial ad removal
                removeAds();
              </script>
            </body>
            </html>
          `;
          
          // Set embed URL và sử dụng WebView
          setEmbedUrl(`data:text/html;charset=utf-8,${encodeURIComponent(movieHtml)}`);
          setUseWebView(true);
          console.log('Using multi-source vidsrc streaming');
        }
        
      } catch (error) {
        console.error('Error loading video:', error);
        setVideoUrl(getSampleVideoByGenre(movie?.genre_ids || []));
        setUseWebView(false);
      } finally {
        setIsLoading(false);
      }
    };

    loadVideo();

    // Cleanup backHandler khi component unmount
    return () => {
      backHandler.remove();
    };
  }, [movie, animeEmbedUrl, onBack, useWebView]);

  const handlePlayPause = async () => {
    if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
      } else {
        await videoRef.current.playAsync();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleControls = () => {
    setShowControls(!showControls);
  };

  const toggleFullScreen = async () => {
    if (videoRef.current) {
      if (isFullScreen) {
        await videoRef.current.dismissFullscreenPlayer();
      } else {
        await videoRef.current.presentFullscreenPlayer();
      }
      setIsFullScreen(!isFullScreen);
    }
  };

  const handleVolumeChange = async (newVolume: number) => {
    if (videoRef.current) {
      await videoRef.current.setVolumeAsync(newVolume);
      setVolume(newVolume);
    }
  };

  const handleRateChange = async (newRate: number) => {
    if (videoRef.current) {
      await videoRef.current.setRateAsync(newRate, true);
      setRate(newRate);
    }
  };

  const formatTime = (timeInSeconds: number) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleSeek = async (seekPosition: number) => {
    if (videoRef.current && duration > 0) {
      const newPosition = (seekPosition * duration) / 100;
      await videoRef.current.setPositionAsync(newPosition * 1000);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.videoContainer} onPress={toggleControls} activeOpacity={1}>
        {/* WebView cho streaming thật từ vidsrc */}
        {useWebView && embedUrl && (
          <WebView
            ref={webViewRef}
            source={{ uri: embedUrl }}
            style={styles.webView}
            allowsFullscreenVideo={true}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            scalesPageToFit={true}
            bounces={false}
            scrollEnabled={false}
            mixedContentMode="always"
            cacheEnabled={false}
            incognito={false}
            thirdPartyCookiesEnabled={true}
            sharedCookiesEnabled={true}
            allowsLinkPreview={false}
            allowsBackForwardNavigationGestures={false}
            pullToRefreshEnabled={false}
            decelerationRate={0.998}
            androidLayerType="hardware"
            userAgent="Mozilla/5.0 (Linux; Android 11; SM-G975F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
            originWhitelist={['*']}
            allowsProtectedMedia={true}
            limitsNavigationsToAppBoundDomains={false}
            allowsAirPlayForMediaPlayback={true}
            mediaCapturePermissionGrantType={'grant'}
            onShouldStartLoadWithRequest={(request) => {
              const { url, navigationType } = request;
              console.log('🌐 Navigation request:', url, 'Type:', navigationType);
              
              // Always allow the initial data: URL load
              if (url.startsWith('data:text/html') || url.startsWith('data:image/')) {
                console.log('✅ Allowing data URL load');
                return true;
              }
              
              // Chặn tất cả quảng cáo và pop-up domains
              const blockedDomains = [
                'googleads', 'doubleclick', 'adsystem', 'googlesyndication',
                'amazon-adsystem', 'facebook.com', 'twitter.com', 'instagram.com',
                'tiktok.com', 'snapchat.com', 'outbrain.com', 'taboola.com',
                'adsense', 'adnxs.com', 'bidswitch.com', 'rubiconproject.com',
                'openx.net', 'pubmatic.com', 'criteo.com', 'amazon.com/gp/aw',
                'play.google.com', 'apps.apple.com', 'market.android.com',
                'popads', 'exoclick', 'propellerads', 'popcash', 'adcash',
                'hilltopads', 'juicyads', 'trafficfactory', 'pornhub.com',
                'xvideos.com', 'xnxx.com', 'redtube.com', 'youporn.com',
                'adsterra', 'clickadu', 'mgid.com', 'revcontent.com',
                'contentad.net', 'revealmobile.com', 'smartadserver.com',
                'appnexus.com', 'adsystem.amazon', 'amazon.co.jp',
                'betting', 'casino', 'lottery', 'gamble', 'porn',
                'adult', 'sex', 'xxx', 'download', 'install',
                'virus', 'malware', 'phishing', 'scam', 'fake'
              ];
              
              // Kiểm tra domain bị chặn
              const isBlockedDomain = blockedDomains.some(blocked => 
                url.toLowerCase().includes(blocked.toLowerCase())
              );
              
              if (isBlockedDomain) {
                console.log('🚫 Blocked ad/malware domain:', url);
                return false;
              }
              
              // Block ALL external navigation to prevent app exit
              if (navigationType === 'click' || navigationType === 'formsubmit' || navigationType === 'other') {
                console.log('🚫 Blocking user navigation to prevent app exit:', url);
                return false;
              }
              
              // Chặn redirect patterns thường gặp
              const suspiciousPatterns = [
                /redirect/i, /popup/i, /ad[s]?[=/]/i, /promo/i,
                /offer/i, /click/i, /goto/i, /out/i, /away/i,
                /tracker/i, /analytics/i, /affiliate/i, /ref=/i,
                /download/i, /install/i, /get-/i, /free-/i,
                /\?utm_/i, /\?ref=/i, /\?aff=/i, /\?source=/i
              ];
              
              const hasSuspiciousPattern = suspiciousPatterns.some(pattern => 
                pattern.test(url)
              );
              
              if (hasSuspiciousPattern) {
                console.log('🚫 Blocked suspicious redirect pattern:', url);
                return false;
              }
              
              // Only allow iframe src loads and resources from trusted domains
              const allowedDomains = [
                'vidsrc.to', 'vidsrc.me', 'vidsrc.xyz', 'vidsrc.cc', 'vidsrc.pro',
                'player.vidsrc', 'embed.vidsrc', 'cdn.vidsrc', 'api.vidsrc',
                '2anime.xyz', 'embed.2anime.xyz', 'cdn.2anime.xyz', 'api.2anime.xyz',
                '2embed.cc', 'embed.smashystream.com', 'multiembed.mov',
                'autoembed.cc', 'embedplay.net', 'moviesapi.club', 'dbgo.fun',
                'googleapis.com', 'gstatic.com', 'youtube.com', 'ytimg.com',
                'jwpcdn.com', 'jwplatform.com', 'hlsjs.video-dev.org',
                'vidcloud.co', 'streamlare.com', 'streamsb.net', 'streamtape.com',
                'fembed.com', 'femax20.com', 'fcdn.stream', 'suzihaza.com',
                'upstream.to', 'mixdrop.co', 'mp4upload.com', 'doodstream.com'
              ];
              
              const isAllowedDomain = allowedDomains.some(domain => url.includes(domain));
              const isResourceLoad = url.startsWith('https://') && (
                url.includes('.js') || url.includes('.css') || url.includes('.mp4') || 
                url.includes('.m3u8') || url.includes('.ts') || url.includes('player') ||
                url.includes('.webm') || url.includes('.mkv') || url.includes('.avi') ||
                url.includes('.mov') || url.includes('video') || url.includes('stream')
              );
              
              if (!isAllowedDomain && !isResourceLoad) {
                console.log('🚫 Blocked unknown domain:', url);
                return false;
              }
              
              // Chặn tham số URL đáng ngờ
              if (url.includes('click=') || url.includes('ad=') || url.includes('popup=') || 
                  url.includes('redirect=') || url.includes('affiliate=')) {
                console.log('🚫 Blocked suspicious URL parameters:', url);
                return false;
              }
              
              console.log('✅ Allowing trusted resource:', url);
              return true;
            }}
            onNavigationStateChange={(navState: any) => {
              console.log('🧭 Navigation state:', navState.url, 'Loading:', navState.loading);
              
              // Prevent any navigation that could exit the app
              if (navState.url && !navState.url.startsWith('data:')) {
                const suspiciousDomains = [
                  'googleads', 'doubleclick', 'adsystem', 'googlesyndication',
                  'amazon-adsystem', 'facebook.com', 'twitter.com', 'instagram.com', 'tiktok.com',
                  'play.google.com', 'apps.apple.com', 'market.android.com',
                  'popads', 'exoclick', 'propellerads', 'popcash', 'adcash',
                  'hilltopads', 'juicyads', 'trafficfactory', 'adsterra', 'clickadu',
                  'mgid.com', 'revcontent.com', 'contentad.net', 'smartadserver.com',
                  'redirect', 'popup', 'download', 'install', 'virus', 'malware',
                  'betting', 'casino', 'lottery', 'gamble', 'porn', 'adult', 'xxx'
                ];
                
                const isBlockedNavigation = suspiciousDomains.some(domain => 
                  navState.url.toLowerCase().includes(domain.toLowerCase())
                );
                
                if (isBlockedNavigation) {
                  console.log('🚫 Suspicious navigation blocked:', navState.url);
                  if (webViewRef.current) {
                    webViewRef.current.stopLoading();
                    
                    // Thêm delay nhỏ trước khi goBack để tránh race condition
                    setTimeout(() => {
                      if (webViewRef.current) {
                        webViewRef.current.goBack();
                      }
                    }, 100);
                  }
                  return;
                }
                
                // Kiểm tra pattern redirect
                const redirectPatterns = [
                  /\/redirect\//i, /\/goto\//i, /\/out\//i, /\/away\//i,
                  /\?redirect=/i, /\?goto=/i, /\?r=/i, /\?url=/i,
                  /click\.php/i, /go\.php/i, /out\.php/i, /redirect\.php/i
                ];
                
                const hasRedirectPattern = redirectPatterns.some(pattern => 
                  pattern.test(navState.url)
                );
                
                if (hasRedirectPattern) {
                  console.log('🚫 Redirect pattern detected, blocking:', navState.url);
                  if (webViewRef.current) {
                    webViewRef.current.stopLoading();
                    setTimeout(() => {
                      if (webViewRef.current) {
                        webViewRef.current.goBack();
                      }
                    }, 100);
                  }
                  return;
                }
              }
              
              // Ngăn chặn multiple redirects liên tiếp
              if (navState.loading && navState.url && navState.url !== embedUrl) {
                const redirectCount = (navState as any).redirectCount || 0;
                if (redirectCount > 3) {
                  console.log('🚫 Too many redirects, stopping navigation');
                  if (webViewRef.current) {
                    webViewRef.current.stopLoading();
                  }
                  return;
                }
                (navState as any).redirectCount = redirectCount + 1;
              }
            }}
            injectedJavaScript={`
              (function() {
                console.log('🛡️ Mobile Video Player - Ultra secure mode');
                
                // Override ALL navigation methods to prevent app exit
                const originalOpen = window.open;
                const originalLocation = window.location;
                
                // Block ALL popups and redirects
                window.open = function() { 
                  console.log('🚫 window.open blocked');
                  return null; 
                };
                
                // Override location methods
                Object.defineProperty(window, 'location', {
                  value: {
                    ...originalLocation,
                    href: originalLocation.href,
                    replace: function(url) {
                      console.log('🚫 location.replace blocked:', url);
                      return false;
                    },
                    assign: function(url) {
                      console.log('🚫 location.assign blocked:', url);
                      return false;
                    },
                    reload: function() {
                      console.log('🚫 location.reload blocked');
                      return false;
                    }
                  },
                  writable: false,
                  configurable: false
                });
                
                // Block alerts and confirms
                window.alert = function() { return null; };
                window.confirm = function() { return true; };
                window.prompt = function() { return null; };
                
                // Block focus/blur events that might trigger ads
                window.onfocus = null;
                window.onblur = null;
                window.onbeforeunload = null;
                window.onunload = null;
                window.onpagehide = null;
                window.onpageshow = null;
                
                // Override setTimeout/setInterval for ad blocking
                const originalSetTimeout = window.setTimeout;
                const originalSetInterval = window.setInterval;
                
                window.setTimeout = function(func, delay, ...args) {
                  if (typeof func === 'string') {
                    const code = func.toLowerCase();
                    if (code.includes('ad') || code.includes('popup') || code.includes('redirect')) {
                      console.log('🚫 Blocked suspicious setTimeout');
                      return 0;
                    }
                  }
                  return originalSetTimeout.call(this, func, delay, ...args);
                };
                
                window.setInterval = function(func, delay, ...args) {
                  if (typeof func === 'string') {
                    const code = func.toLowerCase();
                    if (code.includes('ad') || code.includes('popup') || code.includes('redirect')) {
                      console.log('🚫 Blocked suspicious setInterval');
                      return 0;
                    }
                  }
                  return originalSetInterval.call(this, func, delay, ...args);
                };
                
                // Enhanced click prevention
                document.addEventListener('click', function(e) {
                  const target = e.target;
                  if (target) {
                    // Chặn click vào element có class/id liên quan đến ads
                    const element = target.closest ? target : null;
                    if (element) {
                      const classNames = element.className || '';
                      const elementId = element.id || '';
                      const tagName = element.tagName || '';
                      
                      const suspiciousTerms = [
                        'ad', 'ads', 'advertisement', 'popup', 'overlay', 'banner',
                        'promo', 'offer', 'download', 'install', 'redirect', 'click',
                        'sponsor', 'affiliate', 'tracker', 'analytics'
                      ];
                      
                      const isSuspicious = suspiciousTerms.some(term => 
                        classNames.toLowerCase().includes(term) || 
                        elementId.toLowerCase().includes(term)
                      );
                      
                      if (isSuspicious) {
                        e.preventDefault();
                        e.stopPropagation();
                        e.stopImmediatePropagation();
                        console.log('🚫 Blocked suspicious element click');
                        return false;
                      }
                    }
                    
                    // Chặn tất cả links ngoại trừ video controls
                    if (target.tagName === 'A' || target.closest('a')) {
                      const link = target.tagName === 'A' ? target : target.closest('a');
                      const href = link.href || link.getAttribute('href');
                      
                      if (href && (href.startsWith('http') || href.startsWith('//') || 
                          href.startsWith('market://') || href.startsWith('intent://') ||
                          href.startsWith('android-app://') || href.startsWith('ios-app://'))) {
                        
                        // Allow video player controls
                        const isVideoControl = link.closest('.video-controls') || 
                                             link.closest('.player-controls') ||
                                             href.includes('player') || 
                                             href.includes('video');
                        
                        if (!isVideoControl) {
                          e.preventDefault();
                          e.stopPropagation();
                          e.stopImmediatePropagation();
                          console.log('🚫 Link click blocked:', href);
                          return false;
                        }
                      }
                    }
                  }
                }, true);
                
                // Disable context menu and selection
                document.addEventListener('contextmenu', function(e) {
                  e.preventDefault();
                  e.stopPropagation();
                  return false;
                }, true);
                
                document.addEventListener('selectstart', function(e) {
                  e.preventDefault();
                  return false;
                }, true);
                
                // Block drag events that might trigger downloads
                document.addEventListener('dragstart', function(e) {
                  e.preventDefault();
                  return false;
                }, true);
                
                // Enhanced ad blocking function
                function removeAds() {
                  const adSelectors = [
                    '.ad', '.ads', '.advertisement', '.popup', '.overlay', '.banner',
                    '[id*="ad"]', '[class*="ad"]', '[class*="popup"]', '[id*="popup"]',
                    '[class*="overlay"]', '[style*="position: fixed"]', '[style*="z-index: 999"]',
                    'iframe[src*="ads"]', 'iframe[src*="ad"]', '.adsbygoogle', '#ads',
                    '.ad-container', '.advertisement-container', '.popup-container',
                    '[data-ad]', '[data-advertisement]', '.sponsored', '.promo',
                    'a[href*="ads"]', 'a[href*="ad"]', 'a[href*="popup"]',
                    '.ad-banner', '.ad-popup', '.ad-overlay', '.ad-interstitial',
                    '.popup-ad', '.overlay-ad', '.floating-ad', '.sticky-ad',
                    '.ad-wrapper', '.ads-wrapper', '.advertisement-wrapper',
                    '[class*="sponsor"]', '[id*="sponsor"]', '[class*="promo"]',
                    '[id*="promo"]', '.download-btn', '.install-btn', '.get-app',
                    '[onclick*="window.open"]', '[onclick*="popup"]', '[onclick*="redirect"]',
                    '.close-ad', '.skip-ad', '.ad-close', '.popup-close'
                  ];
                  
                  adSelectors.forEach(selector => {
                    try {
                      const elements = document.querySelectorAll(selector);
                      elements.forEach(element => {
                        if (element && element.parentNode) {
                          // Ẩn element thay vì remove để tránh lỗi
                          element.style.display = 'none !important';
                          element.style.visibility = 'hidden !important';
                          element.style.opacity = '0 !important';
                          element.style.height = '0px !important';
                          element.style.width = '0px !important';
                          element.style.position = 'absolute !important';
                          element.style.left = '-9999px !important';
                          element.style.top = '-9999px !important';
                          
                          // Disable event listeners
                          element.onclick = null;
                          element.onmousedown = null;
                          element.onmouseup = null;
                          element.ontouchstart = null;
                          element.ontouchend = null;
                          
                          // Remove from DOM sau 1 giây
                          setTimeout(() => {
                            try {
                              if (element.parentNode) {
                                element.remove();
                              }
                            } catch(e) {}
                          }, 1000);
                        }
                      });
                    } catch(e) {
                      console.log('Ad blocking error:', e);
                    }
                  });
                  
                  // Remove iframes with suspicious src
                  const iframes = document.querySelectorAll('iframe');
                  iframes.forEach(iframe => {
                    const src = iframe.src || '';
                    const adKeywords = [
                      'ad', 'ads', 'advertisement', 'popup', 'banner', 'promo', 
                      'doubleclick', 'googlesyndication', 'adsystem', 'amazon-adsystem',
                      'outbrain', 'taboola', 'mgid', 'revcontent', 'smartadserver',
                      'popads', 'exoclick', 'propellerads', 'redirect', 'click'
                    ];
                    
                    const isSuspiciousIframe = adKeywords.some(keyword => 
                      src.toLowerCase().includes(keyword)
                    );
                    
                    if (isSuspiciousIframe) {
                      iframe.style.display = 'none';
                      iframe.src = '';
                      setTimeout(() => {
                        try {
                          iframe.remove();
                        } catch(e) {}
                      }, 500);
                    }
                  });
                  
                  // Block suspicious scripts
                  const scripts = document.querySelectorAll('script');
                  scripts.forEach(script => {
                    const src = script.src || '';
                    const content = script.textContent || script.innerHTML || '';
                    
                    const suspiciousKeywords = [
                      'doubleclick', 'googlesyndication', 'adsystem', 'amazon-adsystem',
                      'popup', 'redirect', 'window.open', 'location.href', 'location.replace',
                      'adnxs', 'outbrain', 'taboola', 'mgid', 'revcontent'
                    ];
                    
                    const isSuspiciousScript = suspiciousKeywords.some(keyword => 
                      src.toLowerCase().includes(keyword) || 
                      content.toLowerCase().includes(keyword)
                    );
                    
                    if (isSuspiciousScript) {
                      script.type = 'text/disabled';
                      script.src = '';
                      setTimeout(() => {
                        try {
                          script.remove();
                        } catch(e) {}
                      }, 500);
                    }
                  });
                }
                          element.style.visibility = 'hidden !important';
                          element.style.opacity = '0 !important';
                          element.style.height = '0px !important';
                          element.style.width = '0px !important';
                          element.remove();
                        }
                      });
                    } catch(e) {
                      console.log('Ad blocking error:', e);
                    }
                  });
                  
                  // Remove hidden iframes that might be ads
                  const iframes = document.querySelectorAll('iframe');
                  iframes.forEach(iframe => {
                    const src = iframe.src || '';
                    const adKeywords = ['ad', 'ads', 'advertisement', 'popup', 'banner'];
                    if (adKeywords.some(keyword => src.toLowerCase().includes(keyword))) {
                      iframe.remove();
                    }
                  });
                }
                
                // Mobile-specific optimizations and border removal
                function optimizeForMobile() {
                  // Ensure proper viewport
                  let viewport = document.querySelector('meta[name="viewport"]');
                  if (!viewport) {
                    viewport = document.createElement('meta');
                    viewport.name = 'viewport';
                    document.head.appendChild(viewport);
                  }
                  viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
                  
                  // Remove all borders and outlines
                  const style = document.createElement('style');
                  style.innerHTML = \`
                    * {
                      border: none !important;
                      outline: none !important;
                      box-shadow: none !important;
                      margin: 0 !important;
                      padding: 0 !important;
                    }
                    body, html {
                      border: none !important;
                      outline: none !important;
                      overflow: hidden !important;
                      background: #000 !important;
                    }
                    iframe {
                      border: none !important;
                      outline: none !important;
                      margin: 0 !important;
                      padding: 0 !important;
                    }
                  \`;
                  document.head.appendChild(style);
                  
                  // Disable zoom gestures
                  document.addEventListener('touchstart', function(e) {
                    if (e.touches.length > 1) {
                      e.preventDefault();
                    }
                  }, { passive: false });
                  
                  // Disable double-tap zoom
                  let lastTouchEnd = 0;
                  document.addEventListener('touchend', function(e) {
                    const now = (new Date()).getTime();
                    if (now - lastTouchEnd <= 300) {
                      e.preventDefault();
                    }
                    lastTouchEnd = now;
                  }, false);
                  
                  // Force fullscreen for video elements and remove borders
                  const videos = document.querySelectorAll('video');
                  videos.forEach(video => {
                    video.setAttribute('playsinline', 'true');
                    video.setAttribute('webkit-playsinline', 'true');
                    video.setAttribute('controls', 'true');
                    video.style.width = '100%';
                    video.style.height = '100%';
                    video.style.objectFit = 'contain';
                    video.style.border = 'none';
                    video.style.outline = 'none';
                  });
                }
                
                // Initial cleanup and optimization
                removeAds();
                optimizeForMobile();
                
                // Continuous monitoring
                setInterval(removeAds, 1000);
                
                // Handle dynamic content
                const observer = new MutationObserver(function(mutations) {
                  mutations.forEach(function(mutation) {
                    if (mutation.addedNodes.length > 0) {
                      removeAds();
                      optimizeForMobile();
                    }
                  });
                });
                
                observer.observe(document.body, {
                  childList: true,
                  subtree: true
                });
                
                console.log('✅ Mobile optimizations applied');
                return true;
              })();
            `}
            onLoadStart={() => console.log('🎬 WebView loading started')}
            onLoad={() => {
              console.log('✅ WebView loaded successfully');
              setIsLoading(false);
            }}
            onError={(syntheticEvent: any) => {
              const { nativeEvent } = syntheticEvent;
              console.error('❌ WebView error:', nativeEvent);
              console.log('🔄 Falling back to sample video due to WebView error');
              setUseWebView(false);
              setVideoUrl(getSampleVideoByGenre(movie?.genre_ids || []));
              setIsLoading(false);
            }}
            onLoadEnd={() => {
              console.log('🎯 WebView load ended');
              setIsLoading(false);
            }}
            onHttpError={(syntheticEvent: any) => {
              const { nativeEvent } = syntheticEvent;
              console.error('🌐 HTTP Error:', nativeEvent.statusCode, nativeEvent.description);
              if (nativeEvent.statusCode >= 400) {
                console.log('🔄 HTTP error - switching to sample video');
                setUseWebView(false);
                setVideoUrl(getSampleVideoByGenre(movie?.genre_ids || []));
                setIsLoading(false);
              }
            }}
            onContentProcessDidTerminate={() => {
              console.log('🔄 WebView content process terminated - reloading');
              if (webViewRef.current) {
                webViewRef.current.reload();
              }
            }}
          />
        )}

        {/* Video component cho sample videos */}
        {!useWebView && videoUrl && (
          <Video
            ref={videoRef}
            style={styles.video}
            source={{ uri: videoUrl }}
            useNativeControls={false}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={false}
            isLooping
            volume={volume}
            rate={rate}
            onPlaybackStatusUpdate={(status: AVPlaybackStatus) => {
              if (status.isLoaded) {
                setIsPlaying(status.isPlaying || false);
                setPosition(status.positionMillis || 0);
                setDuration(status.durationMillis || 0);
              }
            }}
          />
        )}
        
        {/* Fallback image chỉ hiển thị khi đang loading hoặc không có cả videoUrl và embedUrl */}
        {isLoading && !(useWebView && embedUrl) && !(!useWebView && videoUrl) && (
          <ImageBackground
            source={{ 
              uri: movie?.backdrop_path 
                ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` 
                : movie?.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : 'https://via.placeholder.com/300x400'
            }}
            style={styles.fallbackImage}
            resizeMode="cover"
          >
            <LinearGradient
              colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)']}
              style={styles.fallbackOverlay}
            >
              <View style={styles.movieInfo}>
                <Text style={styles.movieTitle}>{movie?.title || 'Unknown Movie'}</Text>
                <Text style={styles.movieDescription} numberOfLines={3}>
                  {movie?.overview || 'No description available'}
                </Text>
                <View style={styles.movieMeta}>
                  <Text style={styles.movieYear}>
                    {movie?.release_date ? new Date(movie.release_date).getFullYear() : 'Unknown Year'}
                  </Text>
                  <Text style={styles.movieRating}>
                    ⭐ {movie?.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}
                  </Text>
                </View>
                <Text style={styles.loadingText}>Loading video...</Text>
              </View>
            </LinearGradient>
          </ImageBackground>
        )}

        {/* Background image cho video sample (không cho WebView) */}
        {!useWebView && videoUrl && !isLoading && (
          <ImageBackground
            source={{ 
              uri: movie?.backdrop_path 
                ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` 
                : movie?.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : 'https://via.placeholder.com/300x400'
            }}
            style={[styles.fallbackImage, { opacity: isPlaying ? 0 : 0.3 }]}
            resizeMode="cover"
          />
        )}

        {/* Back button và indicator luôn hiển thị */}
        <View style={styles.backButtonContainer}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          
          {/* Indicator cho loại video */}
          <View style={styles.videoTypeIndicator}>
            <Text style={styles.videoTypeText}>
              {useWebView ? '🎬 Live Streaming' : '📺 Sample Video'}
            </Text>
          </View>
        </View>

        {/* Controls chỉ hiển thị cho Video component (Sample Video), KHÔNG cho WebView */}
        {!useWebView && videoUrl && showControls && (
          <LinearGradient
            colors={[
              'rgba(0, 0, 0, 0.6)',
              'rgba(0, 0, 0, 0.2)',
              'rgba(0, 0, 0, 0.2)',
              'rgba(0, 0, 0, 0.8)'
            ]}
            style={styles.overlay}
          >
            {/* Header Controls cho sample video */}
            <View style={styles.header}>
              <View style={styles.headerRight}>
                <TouchableOpacity style={styles.headerButton}>
                  <Ionicons name="share-outline" size={22} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.headerButton}>
                  <Ionicons name="ellipsis-vertical" size={22} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Play Button */}
            <View style={styles.centerControls}>
              <TouchableOpacity 
                style={styles.playButton}
                onPress={handlePlayPause}
              >
                <LinearGradient
                  colors={['#00D4AA', '#00B894']}
                  style={styles.playButtonGradient}
                >
                  <Ionicons 
                    name={isPlaying ? "pause" : "play"} 
                    size={32} 
                    color="#fff" 
                  />
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Video Controls */}
            <View style={styles.bottomControls}>
              <View style={styles.progressContainer}>
                <TouchableOpacity
                  style={styles.progressBar}
                  onPress={(event) => {
                    const { locationX } = event.nativeEvent;
                    const progressBarWidth = 300; // Fixed width for calculation
                    const seekPercentage = (locationX / progressBarWidth) * 100;
                    handleSeek(Math.max(0, Math.min(100, seekPercentage)));
                  }}
                >
                  <View 
                    style={[
                      styles.progressFill, 
                      { width: duration > 0 ? `${(position / duration) * 100}%` : '0%' }
                    ]} 
                  />
                  <View 
                    style={[
                      styles.progressHandle,
                      { left: duration > 0 ? `${(position / duration) * 100}%` : '0%' }
                    ]} 
                  />
                </TouchableOpacity>
                <Text style={styles.timeText}>
                  {formatTime(position / 1000)} / {formatTime(duration / 1000)}
                </Text>
              </View>
              
              <View style={styles.controlButtons}>
                <TouchableOpacity 
                  style={styles.controlButton}
                  onPress={() => handleVolumeChange(volume > 0 ? 0 : 1)}
                >
                  <Ionicons 
                    name={volume > 0 ? "volume-high" : "volume-mute"} 
                    size={20} 
                    color="#fff" 
                  />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.controlButton}
                  onPress={() => setShowSettings(!showSettings)}
                >
                  <Ionicons name="settings-outline" size={20} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.controlButton}
                  onPress={toggleFullScreen}
                >
                  <Ionicons name="expand" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Settings Menu */}
            {showSettings && (
              <View style={styles.settingsMenu}>
                <Text style={styles.settingsTitle}>Playback Settings</Text>
                
                <View style={styles.settingItem}>
                  <Text style={styles.settingLabel}>Speed</Text>
                  <View style={styles.speedButtons}>
                    {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((speed) => (
                      <TouchableOpacity
                        key={speed}
                        style={[
                          styles.speedButton,
                          rate === speed && styles.activeSpeedButton
                        ]}
                        onPress={() => handleRateChange(speed)}
                      >
                        <Text style={[
                          styles.speedText,
                          rate === speed && styles.activeSpeedText
                        ]}>
                          {speed}x
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.settingItem}>
                  <Text style={styles.settingLabel}>Volume: {Math.round(volume * 100)}%</Text>
                  <View style={styles.volumeSlider}>
                    <TouchableOpacity
                      style={styles.volumeTrack}
                      onPress={(event) => {
                        const { locationX } = event.nativeEvent;
                        const newVolume = locationX / 200; // Assuming track width is 200
                        handleVolumeChange(Math.max(0, Math.min(1, newVolume)));
                      }}
                    >
                      <View style={[styles.volumeFill, { width: `${volume * 100}%` }]} />
                      <View style={[styles.volumeHandle, { left: `${volume * 100}%` }]} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </LinearGradient>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: height * 0.3,
    marginBottom: 20,
    backgroundColor: '#000000',
    borderRadius: 0,
    overflow: 'hidden',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  webView: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000000',
    borderWidth: 0,
    margin: 0,
    padding: 0,
  },
  fallbackImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  fallbackOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  movieInfo: {
    alignItems: 'center',
    maxWidth: '80%',
  },
  movieTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  movieDescription: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
    opacity: 0.9,
  },
  movieMeta: {
    flexDirection: 'row',
    gap: 20,
  },
  movieYear: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  movieRating: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 12,
    textAlign: 'center',
  },
  videoPlayer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backButtonContainer: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 10,
    backgroundColor: 'transparent',
    borderWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
  },
  videoTypeIndicator: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  videoTypeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerControls: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    borderRadius: 40,
    overflow: 'hidden',
    shadowColor: '#00D4AA',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  playButtonGradient: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomControls: {
    gap: 12,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    position: 'relative',
  },
  progressFill: {
    width: '35%',
    height: '100%',
    backgroundColor: '#00D4AA',
    borderRadius: 2,
  },
  progressHandle: {
    position: 'absolute',
    left: '35%',
    top: -4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00D4AA',
    marginLeft: -6,
  },
  timeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    minWidth: 80,
    textAlign: 'right',
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
  },
  controlButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsMenu: {
    position: 'absolute',
    bottom: 80,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 12,
    padding: 16,
    minWidth: 250,
    maxWidth: 300,
  },
  settingsTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  settingItem: {
    marginBottom: 16,
  },
  settingLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  speedButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  speedButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    minWidth: 45,
    alignItems: 'center',
  },
  activeSpeedButton: {
    backgroundColor: '#00D4AA',
  },
  speedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  activeSpeedText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  volumeSlider: {
    width: '100%',
  },
  volumeTrack: {
    width: 200,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    position: 'relative',
  },
  volumeFill: {
    height: '100%',
    backgroundColor: '#00D4AA',
    borderRadius: 2,
  },
  volumeHandle: {
    position: 'absolute',
    top: -4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00D4AA',
    marginLeft: -6,
  },
});

export default VideoPlayer;
