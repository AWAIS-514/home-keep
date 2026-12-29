import tsParser from '@typescript-eslint/parser';

/** Shared lint rules for apps (web: `npm run lint -w @homekeep/web`; also `npx eslint -c eslint.config.mjs apps/web/src apps/mobile/src`). */
export default [
  {
    ignores: ['**/dist/**', '**/node_modules/**'],
  },
  {
    files: [
      'src/**/*.{ts,tsx}',
      'apps/web/src/**/*.{ts,tsx}',
      'apps/mobile/src/**/*.{ts,tsx}',
    ],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-restricted-imports': [
        'warn',
        {
          patterns: [
            {
              group: ['**/apps/web/**', '../../web/**'],
              message:
                'Mobile must not import from web. Use @homekeep/features or @homekeep/shared.',
            },
            {
              group: ['**/apps/mobile/**', '../../mobile/**'],
              message:
                'Web must not import from mobile. Use @homekeep/features or @homekeep/shared.',
            },
          ],
        },
      ],
    },
  },
];
