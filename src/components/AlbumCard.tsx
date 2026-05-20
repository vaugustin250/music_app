// src/components/AlbumCard.tsx

import React, { memo, useCallback } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Album } from '../types';
import { colors, typography, spacing, borderRadius } from '../utils/theme';

interface AlbumCardProps {
  album: Album;
  onPress: (album: Album) => void;
  width?: number;
}

const AlbumCard = memo(({ album, onPress, width = 140 }: AlbumCardProps) => {
  const handlePress = useCallback(() => {
    onPress(album);
  }, [album, onPress]);

  return (
    <Pressable
      style={({ pressed }) => [styles.container, { width }, pressed && styles.pressed]}
      onPress={handlePress}
      android_ripple={{ color: colors.surfaceHighlight }}
    >
      <Image
        source={{ uri: album.artworkUrl100 }}
        style={[styles.artwork, { width, height: width }]}
        resizeMode="cover"
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {album.collectionName}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {album.artistName}
        </Text>
      </View>
    </Pressable>
  );
});

AlbumCard.displayName = 'AlbumCard';

const styles = StyleSheet.create({
  container: {
    marginRight: spacing.md,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.8,
  },
  artwork: {
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceElevated,
  },
  info: {
    paddingVertical: 2,
  },
  title: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  artist: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});

export default AlbumCard;
