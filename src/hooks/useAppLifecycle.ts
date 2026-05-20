// src/hooks/useAppLifecycle.ts

import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useAppDispatch } from './useTypedSelector';
import { appBackgrounded, appForegrounded } from '../redux/slices/lifecycleSlice';

export function useAppLifecycle() {
  const dispatch = useAppDispatch();
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        dispatch(appForegrounded());
      } else if (appState.current === 'active' && nextAppState.match(/inactive|background/)) {
        dispatch(appBackgrounded());
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [dispatch]);
}
