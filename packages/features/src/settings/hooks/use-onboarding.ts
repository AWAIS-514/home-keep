import { useState } from 'react';

import { type HomeKeepServices, type Language, useAuthStore } from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';

export function useOnboarding(
  services: HomeKeepServices,
  run: ServiceRun,
  onComplete?: () => void,
) {
  const user = useAuthStore((s) => s.user);
  const [name, setName] = useState(user?.name ?? '');
  const [country, setCountry] = useState(user?.country ?? 'US');
  const [timeZone, setTimeZone] = useState(user?.timeZone ?? 'UTC');
  const [preferredCurrency, setPreferredCurrency] = useState(user?.preferredCurrency ?? 'USD');
  const [language, setLanguage] = useState<Language>(user?.language ?? 'en-US');
  const [householdName, setHouseholdName] = useState('My Home');
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async () => {
    setValidationError('');
    if (!name.trim()) {
      setValidationError('Full name is required.');
      return;
    }
    if (!householdName.trim()) {
      setValidationError('Household name is required.');
      return;
    }

    const ok = await run(() =>
      services.auth.completeOnboarding(
        {
          name: name.trim(),
          country: country.trim().toUpperCase() || 'US',
          timeZone: timeZone.trim() || 'UTC',
          preferredCurrency: preferredCurrency.trim().toUpperCase() || 'USD',
          language,
        },
        householdName.trim(),
      ),
    );
    if (ok) {
      onComplete?.();
    }
  };

  return {
    name,
    setName,
    country,
    setCountry,
    timeZone,
    setTimeZone,
    preferredCurrency,
    setPreferredCurrency,
    language,
    setLanguage,
    householdName,
    setHouseholdName,
    validationError,
    handleSubmit,
  };
}
