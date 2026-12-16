import type { KoitoTrack } from '../types';

const PLACEHOLDER_IMAGE_UUID = '00000000-0000-0000-0000-000000000000';

interface KoitoArtist {
  id: number;
  name: string;
}

interface KoitoImageSet {
  xs?: string;
  small?: string;
  medium?: string;
  large?: string;
  xl?: string;
}

interface KoitoNowPlayingResponse {
  currently_playing: boolean;
  started_at?: number;
  track?: {
    id: number;
    title: string;
    artists?: KoitoArtist[] | null;
    duration?: number;
    image?: KoitoImageSet | null;
    album_id?: number;
  };
}

function stripTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function resolveAlbumImageUrl(image: KoitoImageSet | null | undefined, publicUrl: string): string {
  const rawImage = image?.medium || image?.large || image?.small || '';
  if (!rawImage || rawImage.includes(PLACEHOLDER_IMAGE_UUID)) {
    return '';
  }
  if (/^https?:\/\//i.test(rawImage)) {
    return rawImage;
  }
  return `${publicUrl}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`;
}

export async function getNowPlayingFromKoito(): Promise<KoitoTrack> {
  const koitoUrl = stripTrailingSlash(process.env.KOITO_URL || 'http://koito:4110');
  const publicUrl = stripTrailingSlash(process.env.KOITO_PUBLIC_URL || 'https://music.onswix.me');
  const apiKey = process.env.KOITO_API_KEY?.trim();

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (apiKey) {
    headers.Authorization = `Token ${apiKey}`;
  }

  try {
    const response = await fetch(`${koitoUrl}/apis/web/v1/now-playing`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error('Koito API error:', response.status);
      return { isPlaying: false };
    }

    const data = (await response.json()) as KoitoNowPlayingResponse;
    if (!data.currently_playing || !data.track?.title) {
      return { isPlaying: false };
    }

    const artist = (data.track.artists ?? [])
      .map((item) => item.name)
      .filter(Boolean)
      .join(', ');

    const albumImageUrl = resolveAlbumImageUrl(data.track.image, publicUrl);
    const url = data.track.id ? `${publicUrl}/track/${data.track.id}` : publicUrl;

    return {
      isPlaying: true,
      id: data.track.id,
      name: data.track.title,
      artist,
      albumImageUrl,
      url,
      duration: data.track.duration,
      startedAt: data.started_at,
    };
  } catch (error) {
    console.error('Error fetching Koito data:', error);
    return { isPlaying: false };
  }
}
