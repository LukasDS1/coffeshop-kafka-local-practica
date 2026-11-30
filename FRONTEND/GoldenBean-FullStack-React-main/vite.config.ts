/// <reference types="vitest" />
/// <reference types="vite/client" />

import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import type { ProxyOptions } from 'vite'

// En AWS, API Gateway recibe todo en una sola URL y reparte por ruta a cada
// microservicio. En local este proxy hace exactamente lo mismo, así el frontend
// llama siempre a "/api-v1/..." y no necesita conocer los puertos.
//
//   /api-v1/coffee   -> coffee-service   :8080
//   /api-v1/pay      -> pay-service      :8081
//   /api-v1/register -> register-service :8082
//   /api-v1/login    -> login-service    :8083
const target = (envName: string, fallback: string): ProxyOptions => ({
  target: process.env[envName] || fallback,
  changeOrigin: true,
  // Spring valida el header Origin (CORS) contra una lista fija de orígenes.
  // Como desde el navegador la llamada ya es del mismo origen (Vite), se quita
  // para que el backend no rechace con 403 si Vite usa otro puerto (5174...) o
  // abres la app como 127.0.0.1 en vez de localhost.
  configure: (proxy) => {
    proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'))
  },
})

const localApiProxy: Record<string, ProxyOptions> = {
  '/api-v1/coffee': target('GB_COFFEE_URL', 'http://localhost:8080'),
  '/api-v1/pay': target('GB_PAY_URL', 'http://localhost:8085'),
  '/api-v1/register': target('GB_REGISTER_URL', 'http://localhost:8082'),
  '/api-v1/login': target('GB_LOGIN_URL', 'http://localhost:8083'),
}

export default defineConfig({
  plugins: [react()],
  server: { proxy: localApiProxy },
  preview: { proxy: localApiProxy },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: 'src/tests/setup/setupTests.ts',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})
