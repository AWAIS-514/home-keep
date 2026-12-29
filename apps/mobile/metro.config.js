const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');
const featuresSrc = path.resolve(monorepoRoot, 'packages/features/src');

/** Web-only RN Web screens; mobile must use `@homekeep/features/native` and subpath imports. */
const blockWebFeatureScreens = new RegExp(
  `${featuresSrc.replace(/[/\\]/g, '[/\\\\]')}[/\\\\].*\\.web\\.(tsx|ts)$`,
);

/**
 * Metro configuration for HomeKeep monorepo
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  watchFolders: [
    path.resolve(monorepoRoot, 'packages'),
    path.resolve(monorepoRoot, 'node_modules'),
  ],
  resolver: {
    nodeModulesPaths: [
      path.resolve(projectRoot, 'node_modules'),
      path.resolve(monorepoRoot, 'node_modules'),
    ],
    blockList: [blockWebFeatureScreens],
    unstable_enableSymlinks: true,
  },
};

module.exports = mergeConfig(getDefaultConfig(projectRoot), config);
