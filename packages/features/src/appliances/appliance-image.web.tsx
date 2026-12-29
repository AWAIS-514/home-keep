import React from 'react';

import { type Appliance, radii } from '@homekeep/shared';

import { useAppliancesWebChrome } from './components/web-chrome';

export function ApplianceImage({
  appliance,
  height = 140,
  width = '100%',
}: {
  appliance: Appliance;
  height?: number;
  width?: number | string;
}): React.JSX.Element | null {
  const { services, useStoredFile } = useAppliancesWebChrome();
  const stored = useStoredFile(appliance.imageFileId, () =>
    services.appliances.openImage(appliance.id),
  );
  const source = appliance.imageFileId ? stored.url : appliance.imageUrl;
  if (!source) return null;
  return (
    <img
      src={source}
      alt={appliance.name}
      loading="lazy"
      style={{ width, height, objectFit: 'cover', borderRadius: radii.md }}
    />
  );
}
