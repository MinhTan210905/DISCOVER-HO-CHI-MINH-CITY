import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Khi chạy trên máy: web và API dùng chung địa chỉ localhost:5173, giống lúc chạy thật.
    // Nhờ vậy cookie đăng nhập hoạt động mà không cần nới lỏng gì.
    proxy: {
      "/api": "http://localhost:5000"
    }
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          utils: ['canvas-confetti', 'mammoth']
        }
      }
    }
  }
});
