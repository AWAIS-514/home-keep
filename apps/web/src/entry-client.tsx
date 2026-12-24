import { AppRegistry } from 'react-native-web';

import { AppWeb } from './App.web';

// Must match entry-server.tsx: both sides start through AppRegistry so the markup is identical.
AppRegistry.registerComponent('HomeKeepWeb', () => AppWeb);

const rootTag = document.getElementById('root');
if (rootTag) {
  AppRegistry.runApplication('HomeKeepWeb', {
    rootTag,
    initialProps: { initialPath: window.location.pathname + window.location.search },
    hydrate: true,
  });
}
