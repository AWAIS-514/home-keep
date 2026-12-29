import React from 'react';

import type { Appliance } from '@homekeep/shared';

import { ApplianceImage } from './appliance-image.web';
import { useAppliancesWebChrome } from './components/web-chrome';
import { getApplianceIcon } from './helpers/get-appliance-icon.helper';

/** The appliance's photo in a small square, or an icon for its kind. */
export function ApplianceThumb({
  appliance,
  size = 40,
}: {
  appliance: Appliance;
  size?: number;
}): React.JSX.Element {
  const { IconTile } = useAppliancesWebChrome();
  return appliance.imageFileId || appliance.imageUrl ? (
    <span style={{ display: 'flex', flexShrink: 0, width: size, height: size }}>
      <ApplianceImage appliance={appliance} width={size} height={size} />
    </span>
  ) : (
    <IconTile name={getApplianceIcon(appliance)} size={size} />
  );
}
