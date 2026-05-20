// src/components/SkeletonLoader.tsx

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { colors, spacing, borderRadius } from '../utils/theme';

export function AlbumCardSkeleton({ width = 140 }: { width?: number }) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [opacity]);

  return (
    <Animated.View style={[styles.albumContainer, { width, opacity }]}>
      <View style={[styles.albumArtwork, { width, height: width }]} />
      <View style={styles.albumLine1} />
      <View style={styles.albumLine2} />
    </Animated.View>
  );
}

export function TrackRowSkeleton() {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [opacity]);

  return (
    <Animated.View style={[styles.trackContainer, { opacity }]}>
      <View style={styles.trackArtwork} />
      <View style={styles.trackInfo}>
        <View style={styles.trackLine1} />
        <View style={styles.trackLine2} />
      </View>
      <View style={styles.trackDuration} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  albumContainer: {
    marginRight: spacing.md,
    gap: spacing.xs,
  },
  albumArtwork: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.sm,
  },
  albumLine1: {
    height: 12,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 4,
    width: '80%',
    marginTop: 4,
  },
  albumLine2: {
    height: 10,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 4,
    width: '50%',
  },
  trackContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  trackArtwork: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceElevated,
    marginRight: spacing.md,
  },
  trackInfo: {
    flex: 1,
    gap: 6,
  },
  trackLine1: {
    height: 12,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 4,
    width: '60%',
  },
  trackLine2: {
    height: 10,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 4,
    width: '40%',
  },
  trackDuration: {
    width: 32,
    height: 10,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 4,
    marginLeft: spacing.sm,
  },
});
