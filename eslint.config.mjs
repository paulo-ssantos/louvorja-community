import { createConfigForNuxt } from '@nuxt/eslint-config';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

const web = await createConfigForNuxt({
  dirs: { root: ['apps/web'], src: ['apps/web/app'] },
}).toConfigs();

export default defineConfig(
  globalIgnores(['**/dist/', '**/.nuxt/', '**/.output/']),
  { files: ['apps/web/**/*.{ts,vue}'], extends: [web] },
  {
    files: ['apps/web/app/components/ui/**/*.vue'],
    rules: { 'vue/require-default-prop': 'off' },
  },
  {
    files: ['apps/api/**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  { files: ['db/**/*.ts'], extends: [tseslint.configs.recommended] },
  prettier,
);
