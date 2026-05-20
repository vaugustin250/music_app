// src/redux/slices/searchSlice.ts

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { SearchResults } from '../../types';
import { searchMusic } from '../../services/itunesApi';

interface SearchState {
  query: string;
  results: SearchResults;
  isLoading: boolean;
  error: string | null;
  hasSearched: boolean;
}

const initialState: SearchState = {
  query: '',
  results: { albums: [], tracks: [] },
  isLoading: false,
  error: null,
  hasSearched: false,
};

export const executeSearch = createAsyncThunk(
  'search/executeSearch',
  async (query: string, { rejectWithValue }) => {
    try {
      const results = await searchMusic(query);
      return results;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Search request failed');
    }
  }
);

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setQuery(state, action: PayloadAction<string>) {
      state.query = action.payload;
      if (!action.payload.trim()) {
        state.results = { albums: [], tracks: [] };
        state.hasSearched = false;
        state.error = null;
      }
    },
    clearSearch(state) {
      state.query = '';
      state.results = { albums: [], tracks: [] };
      state.hasSearched = false;
      state.error = null;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(executeSearch.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.hasSearched = true;
      })
      .addCase(executeSearch.fulfilled, (state, action) => {
        state.isLoading = false;
        state.results = action.payload;
      })
      .addCase(executeSearch.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setQuery, clearSearch } = searchSlice.actions;
export default searchSlice.reducer;
