// src/components/MiniPlayer.tsx

import React, { useEffect, useRef, memo } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useAppSelector, useAppDispatch } from '../hooks/useTypedSelector';
import { togglePlayPause } from '../redux/slices/playerSlice';
import { colors, spacing, typography, borderRadius } from '../utils/theme';
import { truncate } from '../utils/formatters';

const MiniPlayer = memo(() => {
  const dispatch = useAppDispatch();
  const { currentTrack, status } = useAppSelector((s) => s.player);
  const { width } = useWindowDimensions();
  const slideAnim = useRef(new Animated.Value(80)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: currentTrack ? 0 : 80,
      useNativeDriver: true,
      tension: 80,
      friction: 12,
    }).start();
  }, [currentTrack, slideAnim]);

  if (!currentTrack) return null;

  const isPlaying = status === 'playing';

  return (
    <Animated.View
      style={[
        styles.container,
        { width: width - spacing.md * 2, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <Image
        source={{ uri: currentTrack.artworkUrl100 }}
        style={styles.artwork}
        resizeMode="cover"
      />

      <View style={styles.info}>
        <Text style={styles.trackName} numberOfLines={1}>
          {truncate(currentTrack.trackName, 30)}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {currentTrack.artistName}
        </Text>
      </View>

      <Pressable
        onPress={() => dispatch(togglePlayPause())}
        style={styles.playButton}
        hitSlop={8}
      >
        <View style={styles.playIcon}>
          {isPlaying ? (
            // Pause icon
            <View style={styles.pauseIconInner}>
              <View style={styles.pauseBar} />
              <View style={styles.pauseBar} />
            </View>
          ) : (
            // Play triangle
            <View style={styles.playTriangle} />
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
});

MiniPlayer.displayName = 'MiniPlayer';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.md,
    right: spacing.md,
    height: 64,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 12,
  },
  artwork: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surface,
  },
  info: {
    flex: 1,
    marginHorizontal: spacing.md,
  },
  trackName: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  artist: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  playButton: {
    padding: spacing.sm,
  },
  playIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pauseIconInner: {
    flexDirection: 'row',
    gap: 3,
  },
  pauseBar: {
    width: 3,
    height: 12,
    backgroundColor: '#000',
    borderRadius: 2,
  },
  playTriangle: {
    width: 0,
    height: 0,
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderLeftWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: '#000',
    marginLeft: 2,
  },
});

export default MiniPlayer;
