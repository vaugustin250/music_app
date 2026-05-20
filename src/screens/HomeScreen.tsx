// src/screens/HomeScreen.tsx

import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  Image,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAppDispatch, useAppSelector } from '../hooks/useTypedSelector';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { loadHomeData, loadMoreAlbums } from '../redux/slices/albumsSlice';
import { playTrack } from '../redux/slices/playerSlice';

import AlbumCard from '../components/AlbumCard';
import TrackRow from '../components/TrackRow';
import ErrorBanner from '../components/ErrorBanner';
import { AlbumCardSkeleton, TrackRowSkeleton } from '../components/SkeletonLoader';
import { colors, spacing, typography } from '../utils/theme';
import { Album, Track, RootStackParamList } from '../types';
import { formatYear } from '../utils/formatters';

type HomeNav = NativeStackNavigationProp<RootStackParamList>;

const ALBUM_CARD_WIDTH = 140;
const TRACK_ROW_HEIGHT = 60;

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<HomeNav>();
  const { width } = useWindowDimensions();

  const { newReleases, topTracks, featuredAlbum, isLoading, isLoadingMore, hasMore, error } =
    useAppSelector((s) => s.albums);
  const { currentTrack } = useAppSelector((s) => s.player);

  useEffect(() => {
    if (newReleases.length === 0) {
      dispatch(loadHomeData());
    }
  }, [dispatch, newReleases.length]);

  const { onEndReached, onEndReachedThreshold } = useInfiniteScroll({
    isLoading,
    isLoadingMore,
    hasMore,
    onLoadMore: () => dispatch(loadMoreAlbums()),
  });

  const handleAlbumPress = useCallback(
    (album: Album) => navigation.navigate('AlbumDetail', { album }),
    [navigation],
  );

  const handleTrackPress = useCallback(
    (track: Track) => dispatch(playTrack(track)),
    [dispatch],
  );

  const handleRetry = useCallback(() => dispatch(loadHomeData()), [dispatch]);

  const renderAlbumCard = useCallback(
    ({ item }: { item: Album }) => (
      <AlbumCard album={item} onPress={handleAlbumPress} width={ALBUM_CARD_WIDTH} />
    ),
    [handleAlbumPress],
  );

  const renderTrackRow = useCallback(
    ({ item, index }: { item: Track; index: number }) => (
      <TrackRow
        track={item}
        index={index + 1}
        isPlaying={currentTrack?.trackId === item.trackId}
        onPress={handleTrackPress}
        showArtwork
      />
    ),
    [currentTrack, handleTrackPress],
  );

  const renderTrackFooter = useCallback(
    () =>
      isLoadingMore ? (
        <ActivityIndicator color={colors.primary} style={styles.loadingMore} />
      ) : null,
    [isLoadingMore],
  );

  const getTrackItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: TRACK_ROW_HEIGHT,
      offset: TRACK_ROW_HEIGHT * index,
      index,
    }),
    [],
  );

  const ListHeader = (
    <View>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Greeting */}
      <View style={styles.greeting}>
        <Text style={styles.greetingText}>Good evening</Text>
      </View>

      {/* Error */}
      {error && <ErrorBanner message={error} onRetry={handleRetry} />}

      {/* Featured Album Hero */}
      {featuredAlbum && (
        <Pressable
          style={styles.hero}
          onPress={() => handleAlbumPress(featuredAlbum)}
        >
          <Image
            source={{ uri: featuredAlbum.artworkUrl100 }}
            style={[styles.heroImage, { width: width - spacing.md * 2 }]}
            resizeMode="cover"
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroLabel}>Featured Release</Text>
            <Text style={styles.heroTitle} numberOfLines={2}>
              {featuredAlbum.collectionName}
            </Text>
            <Text style={styles.heroArtist}>{featuredAlbum.artistName}</Text>
            <View style={styles.heroMeta}>
              {featuredAlbum.primaryGenreName && (
                <Text style={styles.heroGenre}>{featuredAlbum.primaryGenreName}</Text>
              )}
              {featuredAlbum.releaseDate && (
                <Text style={styles.heroYear}>{formatYear(featuredAlbum.releaseDate)}</Text>
              )}
            </View>
          </View>
        </Pressable>
      )}

      {/* New Releases section header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>New Releases</Text>
      </View>

      {/* Horizontal album scroll */}
      {isLoading && newReleases.length === 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
          {Array.from({ length: 4 }).map((_, i) => (
            <AlbumCardSkeleton key={i} />
          ))}
        </ScrollView>
      ) : (
        <FlatList
          data={newReleases}
          renderItem={renderAlbumCard}
          keyExtractor={(item) => String(item.collectionId)}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
          onEndReached={onEndReached}
          onEndReachedThreshold={onEndReachedThreshold}
          ListFooterComponent={isLoadingMore ? (
            <View style={styles.loadingMoreHorizontal}>
              <ActivityIndicator color={colors.primary} size="small" />
            </View>
          ) : null}
          removeClippedSubviews
          maxToRenderPerBatch={6}
          windowSize={5}
        />
      )}

      {/* Top Tracks section header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Top Tracks</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {isLoading && topTracks.length === 0 ? (
        <ScrollView style={styles.container}>
          {ListHeader}
          {Array.from({ length: 8 }).map((_, i) => (
            <TrackRowSkeleton key={i} />
          ))}
        </ScrollView>
      ) : (
        <FlatList
          data={topTracks}
          renderItem={renderTrackRow}
          keyExtractor={(item) => String(item.trackId)}
          ListHeaderComponent={ListHeader}
          ListFooterComponent={renderTrackFooter}
          getItemLayout={getTrackItemLayout}
          contentContainerStyle={styles.listContent}
          removeClippedSubviews
          maxToRenderPerBatch={10}
          windowSize={5}
          initialNumToRender={12}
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
  greeting: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  greetingText: {
    ...typography.largeTitle,
    color: colors.textPrimary,
  },
  hero: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    overflow: 'hidden',
  },
  heroImage: {
    height: 220,
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  heroLabel: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  heroTitle: {
    ...typography.title1,
    color: colors.textPrimary,
  },
  heroArtist: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 2,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  heroGenre: {
    ...typography.captionBold,
    color: colors.primary,
  },
  heroYear: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.title2,
    color: colors.textPrimary,
  },
  horizontalList: {
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
  },
  loadingMore: {
    paddingVertical: spacing.lg,
  },
  loadingMoreHorizontal: {
    width: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
