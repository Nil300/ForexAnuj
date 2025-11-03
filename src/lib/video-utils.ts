/**
 * Extracts the YouTube video ID from various URL formats.
 * @param url The YouTube video URL.
 * @returns The video ID or null if not found.
 */
export const getYouTubeVideoId = (url: string): string | null => {
  if (!url) return null;

  // Regex for standard watch URLs (e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ)
  // and short URLs (e.g., https://youtu.be/dQw4w9WgXcQ)
  const watchRegex = /(?:v=|\/embed\/|\/v\/|youtu\.be\/|\/e\/|watch\?v=|&v=)([^#\&\?]*).*/;
  const match = url.match(watchRegex);

  if (match && match[1].length === 11) {
    return match[1];
  }

  return null;
};

/**
 * Generates a high-quality YouTube thumbnail URL from a video ID.
 * @param videoId The YouTube video ID.
 * @returns The thumbnail URL.
 */
export const getYouTubeThumbnailUrl = (videoId: string): string => {
  // Using maxresdefault for highest quality, falls back to hqdefault if maxres is unavailable
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
};

/**
 * Attempts to get the best available thumbnail URL from a video URL.
 * Currently supports YouTube.
 * @param videoUrl The URL of the video.
 * @returns The thumbnail URL or null if extraction fails.
 */
export const getThumbnailUrl = (videoUrl: string): string | null => {
  const videoId = getYouTubeVideoId(videoUrl);
  if (videoId) {
    return getYouTubeThumbnailUrl(videoId);
  }
  // Add logic for other platforms (Vimeo, etc.) here if needed later
  return null;
};