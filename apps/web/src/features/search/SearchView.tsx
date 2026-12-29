import React from 'react';

import { SearchView as FeatureSearchView } from '@homekeep/features';

import { SearchWebChrome } from './SearchWebChrome';

export function SearchView(): React.JSX.Element {
  return (
    <SearchWebChrome>
      <FeatureSearchView />
    </SearchWebChrome>
  );
}
