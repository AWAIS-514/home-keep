import { useEffect, useState } from 'react';

import { getServiceErrorMessage, type InvitationPreview, useAuthStore } from '@homekeep/shared';

import { useHouseholdWebChrome } from './components/web-chrome';

export function useJoinView(code: string) {
  const { services, showToast, useNavigation, useServiceAction } = useHouseholdWebChrome();
  const { navigate } = useNavigation();
  const email = useAuthStore((s) => s.user?.email);
  const { run, errorMsg, isPending } = useServiceAction();
  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    let isActive = true;
    setPreview(null);
    setProblem('');
    services.household.getInvitation(code).then(
      (found) => isActive && setPreview(found),
      (error: unknown) => isActive && setProblem(getServiceErrorMessage(error)),
    );
    return () => {
      isActive = false;
    };
  }, [code, email, services.household]);

  const handleJoin = async () => {
    const joined = await run(() => services.household.join(code));
    if (!joined || !preview) return;
    showToast(`You joined ${preview.householdName}.`);
    navigate('/household', { replace: true });
  };

  return { email, preview, problem, errorMsg, isPending, handleJoin, navigate };
}
