import react from '@vitejs/plugin-react';
import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { mockApi } from './scripts/mock-api.ts';

/** GitHub Pages 是静态托管，SPA 的深层路径刷新靠 404.html 回退到 index.html。 */
function spaFallback404() {
  return {
    name: 'spa-fallback-404',
    closeBundle() {
      const root = resolve(process.cwd(), 'dist');
      const index = resolve(root, 'index.html');
      if (existsSync(index)) {
        copyFileSync(index, resolve(root, '404.html'));
      }
    }
  };
}

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), mockApi(), spaFallback404()],
  build: {
    outDir: 'dist',
    emptyOutDir: true
  },
  test: {
    // 只跑手写单测；tests/ai-generated.test.ts 是 W9 任务 3 的审查样本，故意保留错误断言，不参与流水线
    include: ['tests/todo.test.ts'],
    environment: 'node'
  }
});
