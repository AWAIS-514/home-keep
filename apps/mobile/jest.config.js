const preset = require('@react-native/jest-preset');

module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: [
    ...preset.setupFiles,
    require.resolve('react-native-gesture-handler/jestSetup'),
    require.resolve('./jest.setup.js'),
  ],
  transformIgnorePatterns: [
    'node_modules/(?!(?:\\.pnpm/.+/node_modules/)?((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-[^/]+|@gorhom|@homekeep)(/|$))',
  ],
};
