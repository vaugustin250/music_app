// App.tsx

import React from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

import { store, persistor } from './src/redux/store';
import AppNavigator from './src/navigation/AppNavigator';
import { useAppLifecycle } from './src/hooks/useAppLifecycle';
import { colors } from './src/utils/theme';

// Inner component so lifecycle hook has Redux context
function AppContent() {
  useAppLifecycle();
  return <AppNavigator />;
}

// Shown while redux-persist is rehydrating from AsyncStorage
function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingScreen />} persistor={persistor}>
        <AppContent />
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
