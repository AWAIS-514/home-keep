import { useRef, useState } from 'react';

import { getServiceErrorMessage } from '@homekeep/shared';

export function useServiceAction() {
  const [errorMsg, setErrorMsg] = useState('');
  const [isPending, setIsPending] = useState(false);
  const inFlight = useRef(false);

  const run = async (action: () => Promise<unknown>): Promise<boolean> => {
    if (inFlight.current) return false;
    inFlight.current = true;
    setIsPending(true);
    setErrorMsg('');
    try {
      await action();
      return true;
    } catch (error) {
      setErrorMsg(getServiceErrorMessage(error));
      return false;
    } finally {
      inFlight.current = false;
      setIsPending(false);
    }
  };

  return { run, errorMsg, setErrorMsg, isPending };
}
