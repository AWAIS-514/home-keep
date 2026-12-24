import React from 'react';

import { type Appliance, radii } from '@homekeep/shared';

import { useStoredFile } from '../../core/files';
import { services } from '../../core/services';

export function ApplianceImage({
  appliance,
  height = 140,
  width = '100%',
}: {
  appliance: Appliance;
  height?: number;
  width?: number | string;
}): React.JSX.Element | null {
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
