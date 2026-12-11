import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { articleIndex } from './scripts/lib/vite-article-index.mjs'
export default defineConfig({
  // articleIndex: the light list of blog articles (virtual:article-index), see scripts/lib/vite-article-index.mjs
  plugins: [react(), articleIndex()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Stripe SDK — only needed on booking/payment pages
          'vendor-stripe': ['@stripe/stripe-js', '@stripe/react-stripe-js'],
          // Framer Motion — used on marketing + studio pages
          'vendor-motion': ['framer-motion'],
          // Recharts — only dashboard
          'vendor-recharts': ['recharts'],
          // Supabase client
          'vendor-supabase': ['@supabase/supabase-js'],
          // Icons: one file instead of one tiny request per icon shared between pages
          'vendor-icons': ['lucide-react'],
          // React core
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
})
