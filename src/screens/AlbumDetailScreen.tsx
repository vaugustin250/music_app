// src/screens/AlbumDetailScreen.tsx

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';

import { useAppDispatch, useAppSelector } from '../hooks/useTypedSelector';
import { playTrack } from '../redux/slices/playerSlice';
import { fetchAlbumTracks } from '../services/itunesApi';

import TrackRow from '../components/TrackRow';
import ErrorBanner from '../components/ErrorBanner';
import { TrackRowSkeleton } from '../components/SkeletonLoader';
import { colors, spacing, typography, borderRadius } from '../utils/theme';
import { Track, RootStackParamList } from '../types';
import { formatYear } from '../utils/formatters';

type AlbumDetailRoute = RouteProp<RootStackParamList, 'AlbumDetail'>;

const TRACK_ROW_HEIGHT = 60;

export default function AlbumDetailScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const route = useRoute<AlbumDetailRoute>();
  const { width } = useWindowDimensions();
  const { album } = route.params;

  const { currentTrack } = useAppSelector((s) => s.player);

  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTracks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAlbumTracks(album.collectionId);
      setTracks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tracks');
    } finally {
      setIsLoading(false);
    }
  }, [album.collectionId]);

  useEffect(() => {
    loadTracks();
  }, [loadTracks]);

  const handleTrackPress = useCallback(
    (track: Track) => dispatch(playTrack(track)),
    [dispatch],
  );

  const handlePlayAll = useCallback(() => {
    if (tracks.length > 0) {
      dispatch(playTrack(tracks[0]));
    }
  }, [tracks, dispatch]);

  const renderTrackRow = useCallback(
    ({ item }: { item: Track }) => (
      <TrackRow
        track={item}
        index={item.trackNumber}
        isPlaying={currentTrack?.trackId === item.trackId}
        onPress={handleTrackPress}
      />
    ),
    [currentTrack, handleTrackPress],
  );

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: TRACK_ROW_HEIGHT,
      offset: TRACK_ROW_HEIGHT * index,
      index,
    }),
    [],
  );

  const artworkSize = width * 0.5;

  const ListHeader = (
    <View>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Back button */}
      <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
        <View style={styles.backChevron} />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      {/* Album art */}
      <View style={styles.artworkContainer}>
        <Image
          source={{ uri: album.artworkUrl100 }}
          style={{ width: artworkSize, height: artworkSize, borderRadius: borderRadius.sm }}
          resizeMode="cover"
        />
      </View>

      {/* Album info */}
      <View style={styles.albumInfo}>
        <Text style={styles.albumName} numberOfLines={3}>
          {album.collectionName}
        </Text>
        <Text style={styles.artistName}>{album.artistName}</Text>
        <View style={styles.meta}>
          {album.primaryGenreName && (
            <Text style={styles.metaText}>{album.primaryGenreName}</Text>
          )}
          {album.releaseDate && (
            <>
              <View style={styles.metaDot} />
              <Text style={styles.metaText}>{formatYear(album.releaseDate)}</Text>
            </>
          )}
          {album.trackCount && (
            <>
              <View style={styles.metaDot} />
              <Text style={styles.metaText}>{album.trackCount} songs</Text>
            </>
          )}
        </View>
      </View>

      {/* Action buttons */}
      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.playButton, pressed && styles.playButtonPressed]}
          onPress={handlePlayAll}
          disabled={tracks.length === 0}
        >
          <View style={styles.playTriangle} />
          <Text style={styles.playButtonText}>Play</Text>
        </Pressable>

        <Pressable style={styles.shuffleButton}>
          <Text style={styles.shuffleText}>Shuffle</Text>
        </Pressable>
      </View>

      {/* Error */}
      {error && <ErrorBanner message={error} onRetry={loadTracks} />}

      {/* Tracks header */}
      {tracks.length > 0 && (
        <View style={styles.tracksHeader}>
          <Text style={styles.tracksHeaderText}>#</Text>
          <Text style={[styles.tracksHeaderText, { flex: 1 }]}>Title</Text>
          <Text style={styles.tracksHeaderText}>⏱</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.container}>
          {ListHeader}
          {Array.from({ length: 10 }).map((_, i) => (
            <TrackRowSkeleton key={i} />
          ))}
        </View>
      ) : (
        <FlatList
          data={tracks}
          renderItem={renderTrackRow}
          keyExtractor={(item) => String(item.trackId)}
          ListHeaderComponent={ListHeader}
          getItemLayout={getItemLayout}
          contentContainerStyle={styles.listContent}
          removeClippedSubviews
          maxToRenderPerBatch={10}
          windowSize={5}
          initialNumToRender={15}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingBottom: 140,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.xs,
  },
  backChevron: {
    width: 8,
    height: 8,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.textPrimary,
    transform: [{ rotate: '45deg' }],
  },
  backText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  artworkContainer: {
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  albumInfo: {
    paddingHorizontal: spacing.md,
  },
  albumName: {
    ...typography.title1,
    color: colors.textPrimary,
  },
  artistName: {
    ...typography.title3,
    color: colors.primary,
    marginTop: spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    flexWrap: 'wrap',
  },
  metaText: {
    ...typography.callout,
    color: colors.textSecondary,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.textTertiary,
    marginHorizontal: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.round,
    paddingHorizontal: spacing.xl,
    paddingVertical: 14,
    gap: spacing.sm,
  },
  playButtonPressed: {
    backgroundColor: colors.primaryDim,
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
  },
  playButtonText: {
    ...typography.bodyBold,
    color: '#000',
  },
  shuffleButton: {
    borderRadius: borderRadius.round,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    paddingHorizontal: spacing.xl,
    paddingVertical: 14,
  },
  shuffleText: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  tracksHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.separator,
    marginTop: spacing.sm,
  },
  tracksHeaderText: {
    ...typography.caption,
    color: colors.textTertiary,
    width: 32,
    textAlign: 'center',
    marginRight: spacing.md,
  },
});
