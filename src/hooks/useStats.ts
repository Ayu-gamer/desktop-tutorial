import { useEffect, useState } from 'react';
import { ApiError, fetchStats, toApiError } from '../api/todos';
import type { TodoStats } from '../api/todos';

export interface UseStatsResult {
  readonly stats: TodoStats | null;
  readonly loading: boolean;
  readonly error: ApiError | null;
}

/**
 * 统计请求：和 useTodos 各自一套 loading / error / data。
 * stats 挂了不会影响 todos 列表。
 */
export function useStats(): UseStatsResult {
  const [stats, setStats] = useState<TodoStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchStats(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setStats(data);
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(toApiError(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return { stats, loading, error };
}
