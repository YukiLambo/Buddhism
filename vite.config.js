import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' 讓建置結果可直接部署至 GitHub Pages 子路徑或 Vercel 根目錄
export default defineConfig({
  plugins: [react()],
  base: './',
});
