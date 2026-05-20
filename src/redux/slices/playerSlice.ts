// src/redux/slices/playerSlice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Track } from '../../types';

interface PlayerState {
  currentTrack: Track | null;
  status: 'idle' | 'playing' | 'paused';
}

const initialState: PlayerState = {
  currentTrack: null,
  status: 'idle',
};

const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    playTrack(state, action: PayloadAction<Track>) {
      state.currentTrack = action.payload;
      state.status = 'playing';
    },
    togglePlayPause(state) {
      if (state.currentTrack) {
        state.status = state.status === 'playing' ? 'paused' : 'playing';
      }
    },
    stopTrack(state) {
      state.status = 'idle';
      state.currentTrack = null;
    },
  },
});

export const { playTrack, togglePlayPause, stopTrack } = playerSlice.actions;
export default playerSlice.reducer;
