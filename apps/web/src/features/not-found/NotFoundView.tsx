import React from 'react';

import { StateMessage } from '../../components';
import { useNavigation } from '../../core/navigation';
import type { NotFoundViewProps } from './not-found.types';

export function NotFoundView({
  title = 'Page not found',
  message = 'This address does not match any HomeKeep page. Check the link or go back to the start.',
  actionLabel = 'Go to Home',
  actionPath = '/',
}: NotFoundViewProps): React.JSX.Element {
  const { navigate } = useNavigation();
  return (
    <StateMessage
      title={title}
      message={message}
      actionLabel={actionLabel}
      onAction={() => navigate(actionPath)}
    />
  );
}
