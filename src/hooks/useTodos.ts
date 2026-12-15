import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiError,
  createTodo,
  deleteTodo,
  fetchTodos,
  toApiError,
  updateTodo
} from '../api/todos';
import type { Todo } from '../todo';

export interface UseTodosResult {
  readonly todos: readonly Todo[];
  readonly loading: boolean;
  readonly error: ApiError | null;
  readonly submitting: boolean;
  readonly reload: () => void;
  readonly add: (text: string) => void;
  readonly toggle: (id: number) => void;
  readonly remove: (id: number) => void;
}

/**
 * 待办数据：全部来自 /api/todos。
 * - loading / error / todos 三态；
 * - 拉取用 AbortController，卸载或重试时取消旧请求，并用序号丢弃过期响应；
 * - POST / PUT / DELETE 各自防重复：在途时忽略同一个操作。
 */
export function useTodos(): UseTodosResult {
  const [todos, setTodos] = useState<readonly Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const seqRef = useRef(0);
  const todosRef = useRef<readonly Todo[]>([]);
  const addBusyRef = useRef(false);
  const toggleBusyRef = useRef(new Set<number>());
  const deleteBusyRef = useRef(new Set<number>());

  useEffect(() => {
    todosRef.current = todos;
  }, [todos]);

  const reload = useCallback((): void => {
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    const seq = ++seqRef.current;
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetchTodos(controller.signal)
      .then((data) => {
        if (controller.signal.aborted || seq !== seqRef.current) return;
        setTodos(data);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || seq !== seqRef.current) return;
        setError(toApiError(err));
      })
      .finally(() => {
        if (seq === seqRef.current && !controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  const add = useCallback((text: string): void => {
    if (addBusyRef.current) return;
    addBusyRef.current = true;
    setSubmitting(true);

    createTodo(text)
      .then((created) => {
        setTodos((prev) => [...prev, created]);
      })
      .catch((err: unknown) => {
        setError(toApiError(err));
      })
      .finally(() => {
        addBusyRef.current = false;
        setSubmitting(false);
      });
  }, []);

  const toggle = useCallback((id: number): void => {
    if (toggleBusyRef.current.has(id)) return;
    const current = todosRef.current.find((todo) => todo.id === id);
    if (!current) return;

    toggleBusyRef.current.add(id);
    updateTodo(id, !current.completed)
      .then((updated) => {
        setTodos((prev) => prev.map((todo) => (todo.id === id ? updated : todo)));
      })
      .catch((err: unknown) => {
        setError(toApiError(err));
      })
      .finally(() => {
        toggleBusyRef.current.delete(id);
      });
  }, []);

  const remove = useCallback((id: number): void => {
    if (deleteBusyRef.current.has(id)) return;
    deleteBusyRef.current.add(id);

    deleteTodo(id)
      .then(() => {
        setTodos((prev) => prev.filter((todo) => todo.id !== id));
      })
      .catch((err: unknown) => {
        setError(toApiError(err));
      })
      .finally(() => {
        deleteBusyRef.current.delete(id);
      });
  }, []);

  return { todos, loading, error, submitting, reload, add, toggle, remove };
}
