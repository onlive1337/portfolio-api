import type { KoitoTrack } from '../types';
import { cache, CacheTTL } from './cache';
import { artistsMatch, normalizeArtist, normalizeTitle, titlesMatch } from './track-match';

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

interface ITunesSearchResult {
  trackName?: string;
  artistName?: string;
  artworkUrl100?: string;
  trackTimeMillis?: number;
}

interface DeezerSearchResult {
  title?: string;
  duration?: number;
  artist?: {
    name?: string;
  };
  album?: {
    cover_medium?: string;
    cover_big?: string;
  };
}

interface VerifiedTrackMeta {
  coverUrl: string | null;
  duration?: number;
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

async function searchITunesMeta(
  trackTitle: string,
  trackArtists: string[],
  primaryArtist: string
): Promise<VerifiedTrackMeta | null> {
  const term = encodeURIComponent([primaryArtist, trackTitle].filter(Boolean).join(' '));
  if (!term) return null;

  try {
    const response = await fetch(
      `https://itunes.apple.com/search?term=${term}&entity=song&limit=10`,
      {
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!response.ok) return null;

    const data = (await response.json()) as { results?: ITunesSearchResult[] };
    for (const item of data.results ?? []) {
      if (
        item.trackName &&
        item.artistName &&
        item.artworkUrl100 &&
        titlesMatch(trackTitle, item.trackName) &&
        artistsMatch(trackArtists, item.artistName)
      ) {
        return {
          coverUrl: item.artworkUrl100.replace('100x100bb', '300x300bb'),
          duration: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : undefined,
        };
      }
    }
  } catch (error) {
    console.error('Error searching iTunes metadata:', error);
  }

  return null;
}

async function searchDeezerMeta(
  trackTitle: string,
  trackArtists: string[],
  primaryArtist: string
): Promise<VerifiedTrackMeta | null> {
  const q = encodeURIComponent([primaryArtist, trackTitle].filter(Boolean).join(' '));
  if (!q) return null;

  try {
    const response = await fetch(
      `https://api.deezer.com/search?q=${q}&limit=10`,
      {
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!response.ok) return null;

    const data = (await response.json()) as { data?: DeezerSearchResult[] };
    for (const item of data.data ?? []) {
      const cover = item.album?.cover_medium || item.album?.cover_big;
      if (
        item.title &&
        item.artist?.name &&
        cover &&
        titlesMatch(trackTitle, item.title) &&
        artistsMatch(trackArtists, item.artist.name)
      ) {
        return {
          coverUrl: cover,
          duration: item.duration && item.duration > 0 ? Math.round(item.duration) : undefined,
        };
      }
    }
  } catch (error) {
    console.error('Error searching Deezer metadata:', error);
  }

  return null;
}

async function findVerifiedTrackMeta(
  trackTitle: string,
  trackArtists: string[]
): Promise<VerifiedTrackMeta> {
  const normArtists = normalizeArtist(trackArtists.join(' '));
  const normTitle = normalizeTitle(trackTitle);
  if (!normTitle) return { coverUrl: null };

  const cacheKey = `koito_meta:${normArtists}|${normTitle}`;
  const cached = cache.get<VerifiedTrackMeta>(cacheKey);
  if (cached !== null) {
    return cached;
  }

  const primaryArtist = trackArtists[0] || '';
  const itunesMeta = await searchITunesMeta(trackTitle, trackArtists, primaryArtist);
  if (itunesMeta) {
    cache.set(cacheKey, itunesMeta, CacheTTL.LONG);
    return itunesMeta;
  }

  const deezerMeta = await searchDeezerMeta(trackTitle, trackArtists, primaryArtist);
  if (deezerMeta) {
    cache.set(cacheKey, deezerMeta, CacheTTL.LONG);
    return deezerMeta;
  }

  const miss: VerifiedTrackMeta = { coverUrl: null };
  cache.set(cacheKey, miss, CacheTTL.MEDIUM);
  return miss;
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

  const response = await fetch(`${koitoUrl}/apis/web/v1/now-playing`, {
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(`Koito API returned status ${response.status}`);
  }

  const data = (await response.json()) as KoitoNowPlayingResponse;
  if (!data.currently_playing || !data.track?.title) {
    return { isPlaying: false };
  }

  const artistNames = (data.track.artists ?? [])
    .map((item) => item.name)
    .filter(Boolean);
  const artist = artistNames.join(', ');

  const verifiedMeta = await findVerifiedTrackMeta(data.track.title, artistNames);
  const koitoCover = resolveAlbumImageUrl(data.track.image, publicUrl);
  const albumImageUrl = verifiedMeta.coverUrl || koitoCover || '';
  const url = data.track.id ? `${publicUrl}/track/${data.track.id}` : publicUrl;
  const duration =
    data.track.duration && data.track.duration > 0
      ? data.track.duration
      : verifiedMeta.duration;

  return {
    isPlaying: true,
    id: data.track.id,
    name: data.track.title,
    artist,
    albumImageUrl,
    url,
    duration,
    startedAt: data.started_at,
    serverTime: Math.floor(Date.now() / 1000),
  };
}
