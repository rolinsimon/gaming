import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';

/** @type {import('eslint').Linter.Config[]} */
export default [
  { files: ['**/*.{js,mjs,cjs,ts}'] },
  {
    languageOptions: {
      // gsap + CustomEase are auto-imported by src/setup/vite-plugin-gsap.ts
      globals: { ...globals.browser, gsap: 'readonly', CustomEase: 'readonly' },
    },
  },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  {
    ignores: ['lib/*', 'build/*', '.firebase/*', 'resources/*'],
  },
  {
    rules: {
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-var-requires': 'off',
      '@typescript-eslint/no-namespace': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'gsap', message: 'gsap/CustomEase are global (auto-imported by src/setup/vite-plugin-gsap.ts). Do not import.' },
          ],
          patterns: [
            { group: ['gsap/*'], message: 'gsap/CustomEase are global (auto-imported by src/setup/vite-plugin-gsap.ts). Do not import.' },
          ],
        },
      ],
      semi: ['error', 'always'],
      quotes: [
        'error',
        'single',
        {
          allowTemplateLiterals: true,
        },
      ],
    },
  },
  { files: ['src/setup/gsap.ts', 'src/setup/vite-plugin-gsap.ts'], rules: { 'no-restricted-imports': 'off' } },
  eslintConfigPrettier,
];
