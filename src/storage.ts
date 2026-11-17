import { parseTodos, STORAGE_KEY } from './todo';
import type { Todo } from './todo';

/**
 * 读取 localStorage 里的待办：
 * 没数据 / 坏 JSON / 不是数组 / 结构不对，一律回退成空列表，绝不让页面崩。
 */
export function loadTodos(): readonly Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parseTodos(raw);
  } catch {
    return [];
  }
}

/** 写入失败（隐私模式、配额满）只丢持久化，不影响当前会话。 */
export function saveTodos(todos: readonly Todo[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // 忽略
  }
}
