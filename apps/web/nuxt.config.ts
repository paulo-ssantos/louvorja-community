import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['shadcn-nuxt', '@nuxtjs/i18n'],
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  shadcn: { prefix: '', componentDir: '@/components/ui' },
  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'pt-BR',
    detectBrowserLanguage: false,
    locales: [
      { code: 'pt-BR', language: 'pt-BR', file: 'pt-BR.json' },
      { code: 'es', language: 'es', file: 'es.json' },
    ],
  },
  typescript: {
    strict: true,
    // Nuxt type checks only tests/nuxt by default. These tests run in plain Node.
    nodeTsConfig: { include: ['../tests/**/*'] },
  },
  telemetry: false,
});
