// src/screens/SearchScreen.tsx

import React, { useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  Keyboard,
  SectionList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAppDispatch, useAppSelector } from '../hooks/useTypedSelector';
import { useDebounce } from '../hooks/useDebounce';
import { setQuery, clearSearch, executeSearch } from '../redux/slices/searchSlice';
import { playTrack } from '../redux/slices/playerSlice';

import AlbumCard from '../components/AlbumCard';
import TrackRow from '../components/TrackRow';
import ErrorBanner from '../components/ErrorBanner';
import { colors, spacing, typography, borderRadius } from '../utils/theme';
import { Album, Track, RootStackParamList } from '../types';

type SearchNav = NativeStackNavigationProp<RootStackParamList>;

const GENRES = ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'R&B', 'Jazz', 'Classical', 'Country'];
const ALBUM_CARD_WIDTH = 130;

export default function SearchScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<SearchNav>();
  const inputRef = useRef<TextInput>(null);

  const { query, results, isLoading, error, hasSearched } = useAppSelector((s) => s.search);
  const { currentTrack } = useAppSelector((s) => s.player);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      dispatch(executeSearch(debouncedQuery));
    }
  }, [debouncedQuery, dispatch]);

  const handleQueryChange = useCallback(
    (text: string) => dispatch(setQuery(text)),
    [dispatch],
  );

  const handleClear = useCallback(() => {
    dispatch(clearSearch());
    inputRef.current?.focus();
  }, [dispatch]);

  const handleGenrePress = useCallback(
    (genre: string) => {
      dispatch(setQuery(genre));
    },
    [dispatch],
  );

  const handleAlbumPress = useCallback(
    (album: Album) => {
      Keyboard.dismiss();
      navigation.navigate('AlbumDetail', { album });
    },
    [navigation],
  );

  const handleTrackPress = useCallback(
    (track: Track) => {
      Keyboard.dismiss();
      dispatch(playTrack(track));
    },
    [dispatch],
  );

  const renderAlbumCard = useCallback(
    ({ item }: { item: Album }) => (
      <AlbumCard album={item} onPress={handleAlbumPress} width={ALBUM_CARD_WIDTH} />
    ),
    [handleAlbumPress],
  );

  const renderTrackRow = useCallback(
    ({ item }: { item: Track }) => (
      <TrackRow
        track={item}
        isPlaying={currentTrack?.trackId === item.trackId}
        onPress={handleTrackPress}
        showArtwork
      />
    ),
    [currentTrack, handleTrackPress],
  );

  const hasResults = results.albums.length > 0 || results.tracks.length > 0;
  const isEmpty = hasSearched && !isLoading && !hasResults;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search</Text>
        <View style={styles.searchBar}>
          <View style={styles.searchIcon}>
            {/* Search magnifier made from primitives */}
            <View style={styles.searchCircle} />
            <View style={styles.searchHandle} />
          </View>
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={query}
            onChangeText={handleQueryChange}
            placeholder="Artists, songs, podcasts"
            placeholderTextColor={colors.textTertiary}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            clearButtonMode="never"
          />
          {query.length > 0 && (
            <Pressable onPress={handleClear} hitSlop={8} style={styles.clearButton}>
              <View style={styles.clearIcon}>
                <View style={styles.clearLine1} />
                <View style={styles.clearLine2} />
              </View>
            </Pressable>
          )}
        </View>
      </View>

      {/* Loading */}
      {isLoading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={colors.primary} size="small" />
          <Text style={styles.loadingText}>Searching…</Text>
        </View>
      )}

      {/* Error */}
      {error && (
        <ErrorBanner message={error} onRetry={() => dispatch(executeSearch(query))} />
      )}

      {/* Empty state */}
      {isEmpty && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No results found</Text>
          <Text style={styles.emptySubtitle}>
            Try searching for something else
          </Text>
        </View>
      )}

      {/* Browse genres (when no query) */}
      {!query && !hasSearched && (
        <View style={styles.browseContainer}>
          <Text style={styles.browseTitle}>Browse categories</Text>
          <View style={styles.genreGrid}>
            {GENRES.map((genre, i) => (
              <Pressable
                key={genre}
                style={[styles.genreChip, { backgroundColor: GENRE_COLORS[i % GENRE_COLORS.length] }]}
                onPress={() => handleGenrePress(genre)}
              >
                <Text style={styles.genreText}>{genre}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {/* Results */}
      {hasResults && (
        <SectionList
          sections={[
            ...(results.albums.length > 0
              ? [{ title: 'Albums', data: ['albums'] as string[] }]
              : []),
            ...(results.tracks.length > 0
              ? [{ title: 'Songs', data: results.tracks as unknown as string[] }]
              : []),
          ]}
          keyExtractor={(item, index) => `${item}-${index}`}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
          )}
          renderItem={({ item, section }) => {
            if (section.title === 'Albums') {
              return (
                <FlatList
                  data={results.albums}
                  renderItem={renderAlbumCard}
                  keyExtractor={(a) => String((a as Album).collectionId)}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.albumRow}
                />
              );
            }
            return renderTrackRow({ item: item as unknown as Track });
          }}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews
        />
      )}
    </View>
  );
}

const GENRE_COLORS = [
  '#E13300', '#1E3264', '#8400E7', '#148A08',
  '#477D95', '#E8115B', '#BA5D07', '#0D73EC',
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    ...typography.largeTitle,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.textPrimary,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    height: 44,
  },
  searchIcon: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  searchCircle: {
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#000',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  searchHandle: {
    width: 6,
    height: 2,
    backgroundColor: '#000',
    borderRadius: 1,
    position: 'absolute',
    bottom: 2,
    right: 0,
    transform: [{ rotate: '45deg' }],
  },
  input: {
    flex: 1,
    ...typography.body,
    color: '#000',
    padding: 0,
  },
  clearButton: {
    padding: 4,
    marginLeft: spacing.xs,
  },
  clearIcon: {
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearLine1: {
    position: 'absolute',
    width: 12,
    height: 2,
    backgroundColor: '#000',
    borderRadius: 1,
    transform: [{ rotate: '45deg' }],
  },
  clearLine2: {
    position: 'absolute',
    width: 12,
    height: 2,
    backgroundColor: '#000',
    borderRadius: 1,
    transform: [{ rotate: '-45deg' }],
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  loadingText: {
    ...typography.callout,
    color: colors.textSecondary,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    ...typography.title2,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  browseContainer: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  browseTitle: {
    ...typography.title3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  genreChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.sm,
    minWidth: '45%',
  },
  genreText: {
    ...typography.bodyBold,
    color: '#FFF',
  },
  sectionHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  sectionTitle: {
    ...typography.title2,
    color: colors.textPrimary,
  },
  albumRow: {
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
  },
  listContent: {
    paddingBottom: 140,
  },
});
