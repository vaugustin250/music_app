// src/redux/slices/albumsSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Album, Track } from '../../types';
import { fetchNewReleases, fetchTopTracks } from '../../services/itunesApi';

interface AlbumsState {
  newReleases: Album[];
  topTracks: Track[];
  featuredAlbum: Album | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  offset: number;
}

const initialState: AlbumsState = {
  newReleases: [],
  topTracks: [],
  featuredAlbum: null,
  isLoading: false,
  isLoadingMore: false,
  hasMore: true,
  error: null,
  offset: 0,
};

export const loadHomeData = createAsyncThunk(
  'albums/loadHomeData',
  async (_, { rejectWithValue }) => {
    try {
      const [releases, tracks] = await Promise.all([
        fetchNewReleases({ term: 'pop', limit: 20, offset: 0 }),
        fetchTopTracks(20),
      ]);
      // Exclude the first one from new releases list to display uniquely on banner
      const featured = releases.length > 0 ? releases[0] : null;
      const remainingReleases = releases.slice(1);
      return { releases: remainingReleases, tracks, featured };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch home data');
    }
  }
);

export const loadMoreAlbums = createAsyncThunk(
  'albums/loadMoreAlbums',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = (getState() as any).albums as AlbumsState;
      // Offset matches current releases count + 1 (since featured album is skipped)
      const nextOffset = state.newReleases.length + 1;
      const releases = await fetchNewReleases({ term: 'pop', limit: 10, offset: nextOffset });
      return releases;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch more releases');
    }
  }
);

const albumsSlice = createSlice({
  name: 'albums',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadHomeData.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadHomeData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.newReleases = action.payload.releases;
        state.topTracks = action.payload.tracks;
        state.featuredAlbum = action.payload.featured;
        state.offset = action.payload.releases.length + 1;
        state.hasMore = action.payload.releases.length > 0;
      })
      .addCase(loadHomeData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(loadMoreAlbums.pending, (state) => {
        state.isLoadingMore = true;
      })
      .addCase(loadMoreAlbums.fulfilled, (state, action) => {
        state.isLoadingMore = false;
        if (action.payload.length > 0) {
          state.newReleases.push(...action.payload);
          state.offset = state.newReleases.length + 1;
        } else {
          state.hasMore = false;
        }
      })
      .addCase(loadMoreAlbums.rejected, (state) => {
        state.isLoadingMore = false;
      });
  },
});

export default albumsSlice.reducer;
