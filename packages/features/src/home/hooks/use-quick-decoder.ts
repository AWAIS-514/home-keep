import { useState } from 'react';

import { isSameCode, useHomeKeepDataStore } from '@homekeep/shared';
import { buildDecoderPath } from '@homekeep/navigation';

import { useHomeWebChrome } from '../components/web-chrome';

export function useQuickDecoder() {
  const { useNavigation } = useHomeWebChrome();
  const { navigate } = useNavigation();
  const errorCodes = useHomeKeepDataStore((s) => s.errorCodes);
  const [code, setCode] = useState('');

  const handleSubmit = () => {
    const wanted = code.trim();
    const [match, ...others] = errorCodes.filter((entry) => isSameCode(entry.code, wanted));
    if (match && others.length === 0) return navigate(buildDecoderPath(match.brand, match.code));
    navigate(wanted ? `/decoder?q=${encodeURIComponent(wanted)}` : '/decoder');
  };

  return { errorCodes, code, setCode, handleSubmit };
}
