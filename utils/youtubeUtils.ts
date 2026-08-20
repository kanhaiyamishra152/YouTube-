
/**
 * Extracts YouTube Video ID from various URL formats.
 * @param url The YouTube URL.
 * @returns The video ID string if found, otherwise null.
 */
export const extractYouTubeData = (urlString: string): { videoId: string | null, playlistId: string | null, index: string | null } | null => {
  if (!urlString || typeof urlString !== 'string') {
    return null;
  }
  
  try {
    // Add protocol if missing to make it a valid URL
    const hasProtocol = /^https?:\/\//i.test(urlString);
    const validUrl = hasProtocol ? urlString : `https://${urlString}`;
    const url = new URL(validUrl);

    let videoId: string | null = null;
    let playlistId: string | null = url.searchParams.get('list');
    let index: string | null = url.searchParams.get('index');

    // youtu.be/VIDEO_ID
    if (url.hostname === 'youtu.be') {
      videoId = url.pathname.slice(1);
    } 
    // youtube.com/(watch|live|shorts|embed|v)/VIDEO_ID
    else if (
      url.hostname.includes('youtube.com') || 
      url.hostname.includes('youtube-nocookie.com')
    ) {
      if (url.pathname.startsWith('/watch')) {
        videoId = url.searchParams.get('v');
      } else {
        const pathParts = url.pathname.split('/').filter(Boolean);
        if (
          pathParts.length > 0 && 
          ['live', 'shorts', 'embed', 'v'].includes(pathParts[0])
        ) {
          videoId = pathParts[1] || null;
        }
      }
    }

    if (videoId || playlistId) {
      return { videoId, playlistId, index };
    }

    return null;
  } catch (e) {
    // Fallback regex if URL parsing fails
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|live|shorts)\/|.*[?&]v=)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/;
    const match = urlString.match(regex);
    if (match && match[1]) {
      return { videoId: match[1], playlistId: null, index: null };
    }
    return null;
  }
};