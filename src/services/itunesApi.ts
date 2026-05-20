// src/services/itunesApi.ts

import { Album, Track, SearchResults } from '../types';

const BASE_URL = 'https://itunes.apple.com';
const DEFAULT_LIMIT = 20;

// Helper to transform iTunes raw result into typed Album
const toAlbum = (raw: Record<string, unknown>): Album => ({
  collectionId: raw.collectionId as number,
  collectionName: raw.collectionName as string,
  artistName: raw.artistName as string,
  artworkUrl100: (raw.artworkUrl100 as string)?.replace('100x100', '300x300') ?? '',
  artworkUrl60: raw.artworkUrl60 as string,
  primaryGenreName: raw.primaryGenreName as string,
  releaseDate: raw.releaseDate as string,
  trackCount: raw.trackCount as number,
  collectionPrice: raw.collectionPrice as number,
  currency: raw.currency as string,
  amgArtistId: raw.amgArtistId as number,
});

// Helper to transform iTunes raw result into typed Track
const toTrack = (raw: Record<string, unknown>): Track => ({
  trackId: raw.trackId as number,
  trackName: raw.trackName as string,
  artistName: raw.artistName as string,
  albumName: raw.collectionName as string,
  artworkUrl100: (raw.artworkUrl100 as string)?.replace('100x100', '300x300') ?? '',
  artworkUrl60: raw.artworkUrl60 as string,
  previewUrl: raw.previewUrl as string,
  trackTimeMillis: raw.trackTimeMillis as number,
  trackNumber: raw.trackNumber as number,
  primaryGenreName: raw.primaryGenreName as string,
  releaseDate: raw.releaseDate as string,
  collectionId: raw.collectionId as number,
  collectionPrice: raw.collectionPrice as number,
  currency: raw.currency as string,
});

interface FetchNewReleasesParams {
  term?: string;
  limit?: number;
  offset?: number;
}

export const fetchNewReleases = async ({
  term = 'pop',
  limit = DEFAULT_LIMIT,
  offset = 0,
}: FetchNewReleasesParams = {}): Promise<Album[]> => {
  const params = new URLSearchParams({
    term,
    entity: 'album',
    media: 'music',
    limit: String(limit),
    offset: String(offset),
  });

  const response = await fetch(`${BASE_URL}/search?${params}`);

  if (!response.ok) {
    throw new Error(`iTunes API error: ${response.status}`);
  }

  const json = await response.json();
  const results = json.results as Record<string, unknown>[];

  return results
    .filter((r) => r.wrapperType === 'collection' && r.collectionType === 'Album')
    .map(toAlbum);
};

export const fetchTopTracks = async (limit = DEFAULT_LIMIT): Promise<Track[]> => {
  // Fetch top tracks using a popular genre term
  const terms = ['hip-hop', 'pop', 'rock', 'electronic'];
  const term = terms[Math.floor(Math.random() * terms.length)];

  const params = new URLSearchParams({
    term,
    entity: 'musicTrack',
    media: 'music',
    limit: String(limit),
  });

  const response = await fetch(`${BASE_URL}/search?${params}`);

  if (!response.ok) {
    throw new Error(`iTunes API error: ${response.status}`);
  }

  const json = await response.json();
  const results = json.results as Record<string, unknown>[];

  return results
    .filter((r) => r.wrapperType === 'track' && r.kind === 'song')
    .map(toTrack);
};

export const fetchAlbumTracks = async (albumId: number): Promise<Track[]> => {
  const params = new URLSearchParams({
    id: String(albumId),
    entity: 'song',
  });

  const response = await fetch(`${BASE_URL}/lookup?${params}`);

  if (!response.ok) {
    throw new Error(`iTunes API error: ${response.status}`);
  }

  const json = await response.json();
  const results = json.results as Record<string, unknown>[];

  // First result is the album itself; rest are tracks
  return results
    .filter((r) => r.wrapperType === 'track' && r.kind === 'song')
    .map(toTrack)
    .sort((a, b) => (a.trackNumber ?? 0) - (b.trackNumber ?? 0));
};

export const searchMusic = async (
  query: string,
  limit = DEFAULT_LIMIT,
): Promise<SearchResults> => {
  if (!query.trim()) {
    return { albums: [], tracks: [] };
  }

  // Parallel fetch albums and tracks
  const [albumsRes, tracksRes] = await Promise.allSettled([
    fetch(
      `${BASE_URL}/search?${new URLSearchParams({
        term: query,
        entity: 'album',
        media: 'music',
        limit: String(limit),
      })}`,
    ),
    fetch(
      `${BASE_URL}/search?${new URLSearchParams({
        term: query,
        entity: 'musicTrack',
        media: 'music',
        limit: String(limit),
      })}`,
    ),
  ]);

  const albums: Album[] = [];
  const tracks: Track[] = [];

  if (albumsRes.status === 'fulfilled' && albumsRes.value.ok) {
    const json = await albumsRes.value.json();
    const results = json.results as Record<string, unknown>[];
    albums.push(
      ...results
        .filter((r) => r.wrapperType === 'collection' && r.collectionType === 'Album')
        .map(toAlbum),
    );
  }

  if (tracksRes.status === 'fulfilled' && tracksRes.value.ok) {
    const json = await tracksRes.value.json();
    const results = json.results as Record<string, unknown>[];
    tracks.push(
      ...results
        .filter((r) => r.wrapperType === 'track' && r.kind === 'song')
        .map(toTrack),
    );
  }

  return { albums, tracks };
};
