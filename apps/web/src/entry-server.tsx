import React from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { AppRegistry } from 'react-native-web';

import { AppWeb } from './App.web';

AppRegistry.registerComponent('HomeKeepWeb', () => AppWeb);

export function render(urlPath: string): { html: string; styleTag: string } {
  const { element, getStyleElement } = AppRegistry.getApplication('HomeKeepWeb', {
    initialProps: { initialPath: urlPath },
  });

  const html = renderToString(element as React.ReactElement);
  const styleTag = renderToStaticMarkup(getStyleElement());
  return { html, styleTag };
}
