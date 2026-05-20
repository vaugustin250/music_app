// src/components/TrackRow.tsx

import React, { memo, useCallback } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Track } from '../types';
import { colors, typography, spacing, borderRadius } from '../utils/theme';
import { formatDuration, truncate } from '../utils/formatters';

interface TrackRowProps {
  track: Track;
  index?: number;
  isPlaying?: boolean;
  onPress: (track: Track) => void;
  showArtwork?: boolean;
}

const TrackRow = memo(
  ({ track, index, isPlaying, onPress, showArtwork = false }: TrackRowProps) => {
    const handlePress = useCallback(() => {
      onPress(track);
    }, [track, onPress]);

    return (
      <Pressable
        style={({ pressed }) => [styles.container, pressed && styles.pressed]}
        onPress={handlePress}
        android_ripple={{ color: colors.surfaceHighlight }}
      >
        {showArtwork ? (
          <Image
            source={{ uri: track.artworkUrl100 }}
            style={styles.artwork}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.indexContainer}>
            {isPlaying ? (
              <View style={styles.playingIndicator}>
                <View style={[styles.bar, styles.bar1]} />
                <View style={[styles.bar, styles.bar2]} />
                <View style={[styles.bar, styles.bar3]} />
              </View>
            ) : (
              <Text style={styles.index}>{index ?? ''}</Text>
            )}
          </View>
        )}

        <View style={styles.info}>
          <Text
            style={[styles.trackName, isPlaying && styles.trackNamePlaying]}
            numberOfLines={1}
          >
            {truncate(track.trackName, 45)}
          </Text>
          <Text style={styles.artist} numberOfLines={1}>
            {track.artistName}
          </Text>
        </View>

        <Text style={styles.duration}>{formatDuration(track.trackTimeMillis)}</Text>
      </Pressable>
    );
  },
  (prev, next) =>
    prev.track.trackId === next.track.trackId && prev.isPlaying === next.isPlaying,
);

TrackRow.displayName = 'TrackRow';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  pressed: {
    backgroundColor: colors.surfaceHighlight,
  },
  artwork: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceElevated,
    marginRight: spacing.md,
  },
  indexContainer: {
    width: 32,
    alignItems: 'center',
    marginRight: spacing.md,
  },
  index: {
    ...typography.body,
    color: colors.textSecondary,
  },
  playingIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 16,
    gap: 2,
  },
  bar: {
    width: 3,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  bar1: { height: 10 },
  bar2: { height: 16 },
  bar3: { height: 7 },
  info: {
    flex: 1,
  },
  trackName: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  trackNamePlaying: {
    color: colors.primary,
  },
  artist: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  duration: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
});

export default TrackRow;
