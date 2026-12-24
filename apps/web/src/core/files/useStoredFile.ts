import { useEffect, useRef, useState } from 'react';

import { getServiceErrorMessage, type StoredFile } from '@homekeep/shared';

/** Opens a private file as a temporary address that only this page can use. */
export function useStoredFile(fileId: string | undefined, open: () => Promise<StoredFile>) {
  const [url, setUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    setUrl('');
    setErrorMsg('');
    if (!fileId) return undefined;
    let isActive = true;
    let created = '';
    openRef.current().then(
      (file) => {
        if (!isActive) return;
        created = URL.createObjectURL(new Blob([file.content], { type: file.mimeType }));
        setUrl(created);
      },
      (error: unknown) => {
        if (isActive) setErrorMsg(getServiceErrorMessage(error));
      },
    );
    return () => {
      isActive = false;
      if (created) URL.revokeObjectURL(created);
    };
  }, [fileId]);

  return { url, errorMsg };
}
