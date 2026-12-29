import type { OwnedRecord, SharableKind } from '@homekeep/shared';

import { useHouseholdAccess } from './use-household-access';
import { useHouseholdWebChrome } from '../components/web-chrome';

export function useSharingControls(kind: SharableKind, record: OwnedRecord & { id: string }) {
  const { services, showToast, useServiceAction } = useHouseholdWebChrome();
  const { hasOthers, isCreator, getCreatorName } = useHouseholdAccess();
  const { run, errorMsg, isPending } = useServiceAction();
  const isPrivate = Boolean(record.isPrivate);

  const handleToggle = async () => {
    const saved = await run(() => services.sharing.setPrivate(kind, record.id, !isPrivate));
    if (saved) showToast(isPrivate ? 'Shared with your household.' : 'Only you can see it now.');
  };

  return { hasOthers, isCreator, getCreatorName, isPrivate, errorMsg, isPending, handleToggle };
}
