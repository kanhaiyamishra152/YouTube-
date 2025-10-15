
/**
 * Extracts YouTube Video ID from various URL formats.
 * @param url The YouTube URL.
 * @returns The video ID string if found, otherwise null.
 */
export const extractVideoId = (url: string): string | null => {
  if (!url || typeof url !== 'string') {
    return null;
  }
  // Regex to capture video ID from various YouTube URL formats
  // Supports:
  // - youtube.com/watch?v=VIDEO_ID
  // - youtu.be/VIDEO_ID
  // - youtube.com/embed/VIDEO_ID
  // - youtube.com/v/VIDEO_ID
  // - youtube.com/live/VIDEO_ID
  // - Also handles URLs with extra parameters, http/https
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|live)\/|.*[?&]v=)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  
  return match ? match[1] : null;
};