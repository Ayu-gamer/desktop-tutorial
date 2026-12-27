import { isTodo } from '../todo';
import type { Todo } from '../todo';
import * as staticApi from './staticDemo';

/** API 基址：开发默认空串（走 vite 代理/Mock 插件），生产可用 VITE_API_URL 指向后端。 */
export const API_BASE = import.meta.env.VITE_API_URL ?? '';

/** GitHub Pages 静态部署时退化为浏览器本地实现；开发/preview 仍走真实 HTTP 接口。 */
const STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === 'true';

/** 四类错误：网络、HTTP 状态、业务结构、响应解析。 */
export type ApiErrorKind = 'network' | 'http' | 'business' | 'parse';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  // catch 里的 unknown：先收窄成 Error，再兜底
  if (error instanceof Error && error.name === 'AbortError') {
    return new ApiError('network', '请求已取消');
  }
  const message = error instanceof Error ? error.message : String(error);
  return new ApiError('network', message || '网络错误');
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    throw new ApiError('parse', '响应不是合法的 JSON');
  }
}

function ensureOk(res: Response): void {
  if (!res.ok) {
    throw new ApiError('http', `HTTP ${res.status}`, res.status);
  }
}

/** GET /api/todos：校验 response.ok、逐项校验 Todo 结构，返回一个新数组。 */
export async function fetchTodos(signal?: AbortSignal): Promise<readonly Todo[]> {
  if (STATIC_DEMO) return staticApi.staticFetchTodos(signal);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/todos`, { signal });
  } catch (error) {
    throw toApiError(error);
  }
  ensureOk(res);

  const data = await readJson(res);
  if (!Array.isArray(data)) {
    throw new ApiError('business', '返回数据不是数组');
  }
  const list: readonly unknown[] = data;
  const valid = list.filter((item) => isTodo(item));
  if (valid.length !== list.length) {
    throw new ApiError('business', '列表里有结构不对的任务');
  }
  return valid;
}

/** POST /api/todos：返回服务端创建的 Todo；204 或空响应一律按解析错误处理。 */
export async function createTodo(text: string, signal?: AbortSignal): Promise<Todo> {
  if (STATIC_DEMO) return staticApi.staticCreateTodo(text, signal);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal
    });
  } catch (error) {
    throw toApiError(error);
  }
  ensureOk(res);

  const data = await readJson(res);
  if (!isTodo(data)) {
    throw new ApiError('business', '返回的任务结构不对');
  }
  return data;
}

/** PUT /api/todos/:id：切换完成状态。 */
export async function updateTodo(id: number, completed: boolean, signal?: AbortSignal): Promise<Todo> {
  if (STATIC_DEMO) return staticApi.staticUpdateTodo(id, completed, signal);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed }),
      signal
    });
  } catch (error) {
    throw toApiError(error);
  }
  ensureOk(res);

  const data = await readJson(res);
  if (!isTodo(data)) {
    throw new ApiError('business', '返回的任务结构不对');
  }
  return data;
}

/** DELETE /api/todos/:id：204 没有响应体，不解析 JSON。 */
export async function deleteTodo(id: number, signal?: AbortSignal): Promise<void> {
  if (STATIC_DEMO) return staticApi.staticDeleteTodo(id, signal);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/todos/${id}`, { method: 'DELETE', signal });
  } catch (error) {
    throw toApiError(error);
  }
  ensureOk(res);
}

export interface TodoStats {
  readonly total: number;
  readonly active: number;
  readonly completed: number;
}

/** GET /api/stats：独立于 todos 的统计请求。 */
export async function fetchStats(signal?: AbortSignal): Promise<TodoStats> {
  if (STATIC_DEMO) return staticApi.staticFetchStats(signal);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/stats`, { signal });
  } catch (error) {
    throw toApiError(error);
  }
  ensureOk(res);

  const data = await readJson(res);
  const record = data as Partial<TodoStats> | null;
  if (!record || typeof record.total !== 'number' || typeof record.active !== 'number' || typeof record.completed !== 'number') {
    throw new ApiError('business', '统计数据结构不对');
  }
  return { total: record.total, active: record.active, completed: record.completed };
}
