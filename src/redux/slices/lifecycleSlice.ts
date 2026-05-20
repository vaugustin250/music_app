// src/redux/slices/lifecycleSlice.ts

import { createSlice } from '@reduxjs/toolkit';

interface LifecycleState {
  appState: 'active' | 'background' | 'inactive';
  lastActiveTimestamp: number;
}

const initialState: LifecycleState = {
  appState: 'active',
  lastActiveTimestamp: Date.now(),
};

const lifecycleSlice = createSlice({
  name: 'lifecycle',
  initialState,
  reducers: {
    appBackgrounded(state) {
      state.appState = 'background';
      state.lastActiveTimestamp = Date.now();
      console.log('App entered background state.');
    },
    appForegrounded(state) {
      state.appState = 'active';
      console.log('App returned to active foreground state.');
    },
  },
});

export const { appBackgrounded, appForegrounded } = lifecycleSlice.actions;
export default lifecycleSlice.reducer;
