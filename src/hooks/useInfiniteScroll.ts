// src/hooks/useInfiniteScroll.ts

import { useCallback } from 'react';

interface UseInfiniteScrollProps {
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  threshold?: number;
}

export function useInfiniteScroll({
  isLoading,
  isLoadingMore,
  hasMore,
  onLoadMore,
  threshold = 0.5,
}: UseInfiniteScrollProps) {
  const onEndReached = useCallback(() => {
    if (!isLoading && !isLoadingMore && hasMore) {
      onLoadMore();
    }
  }, [isLoading, isLoadingMore, hasMore, onLoadMore]);

  return {
    onEndReached,
    onEndReachedThreshold: threshold,
  };
}
