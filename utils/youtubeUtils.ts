
/**
 * Extracts YouTube Video ID from various URL formats.
 * @param url The YouTube URL.
 * @returns The video ID string if found, otherwise null.
 */
export const extractVideoId = (urlString: string): string | null => {
  if (!urlString || typeof urlString !== 'string') {
    return null;
  }
  
  try {
    // Add protocol if missing to make it a valid URL
    const hasProtocol = /^https?:\/\//i.test(urlString);
    const validUrl = hasProtocol ? urlString : `https://${urlString}`;
    const url = new URL(validUrl);

    // youtu.be/VIDEO_ID
    if (url.hostname === 'youtu.be') {
      return url.pathname.slice(1); // remove leading slash
    }

    // youtube.com/(watch|live|shorts|embed|v)/VIDEO_ID
    if (
      url.hostname.includes('youtube.com') || 
      url.hostname.includes('youtube-nocookie.com')
    ) {
      if (url.pathname.startsWith('/watch')) {
        return url.searchParams.get('v');
      }
      
      const pathParts = url.pathname.split('/').filter(Boolean);
      if (
        pathParts.length > 0 && 
        ['live', 'shorts', 'embed', 'v'].includes(pathParts[0])
      ) {
        return pathParts[1] || null;
      }
    }

    return null;
  } catch (e) {
    // Fallback regex if URL parsing fails
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|live|shorts)\/|.*[?&]v=)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/;
    const match = urlString.match(regex);
    return match ? match[1] : null;
  }
};