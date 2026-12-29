module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    'no-restricted-imports': [
      'warn',
      {
        patterns: [
          {
            group: ['../../web/**', 'apps/web/**'],
            message:
              'Mobile must not import from the web app. Use @homekeep/features or @homekeep/shared.',
          },
        ],
      },
    ],
  },
};
