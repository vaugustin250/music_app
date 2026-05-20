// src/types/index.ts

export interface Album {
  collectionId: number;
  collectionName: string;
  artistName: string;
  artworkUrl100: string;
  artworkUrl60: string;
  primaryGenreName: string;
  releaseDate: string;
  trackCount: number;
  collectionPrice: number;
  currency: string;
  amgArtistId?: number;
}

export interface Track {
  trackId: number;
  trackName: string;
  artistName: string;
  albumName: string;
  artworkUrl100: string;
  artworkUrl60: string;
  previewUrl: string;
  trackTimeMillis: number;
  trackNumber: number;
  primaryGenreName: string;
  releaseDate: string;
  collectionId: number;
  collectionPrice: number;
  currency: string;
}

export interface SearchResults {
  albums: Album[];
  tracks: Track[];
}

export type RootStackParamList = {
  Main: undefined;
  AlbumDetail: { album: Album };
};

export type TabParamList = {
  Home: undefined;
  Search: undefined;
};
