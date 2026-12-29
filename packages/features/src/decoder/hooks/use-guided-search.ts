import { useState } from 'react';

import {
  getDecoderChoices,
  lookupErrorCodes,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { buildDecoderPath } from '@homekeep/navigation';

import type { DecoderNavigate } from '../components/web-chrome';

export function useGuidedSearch({ navigate, query }: Pick<DecoderNavigate, 'navigate' | 'query'>) {
  const errorCodes = useHomeKeepDataStore((s) => s.errorCodes);
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [code, setCode] = useState('');
  const [quickSearch, setQuickSearch] = useState(query.get('q') ?? '');
  const [errorMsg, setErrorMsg] = useState('');

  const choices = getDecoderChoices(errorCodes, { category, brand });

  const chooseCategory = (next: string) => {
    setCategory(next);
    const { brands } = getDecoderChoices(errorCodes, { category: next });
    if (brand && !brands.includes(brand)) {
      setBrand('');
      setModel('');
    }
  };

  const chooseBrand = (next: string) => {
    setBrand(next);
    setModel('');
  };

  const chooseAppliance = (id: string) => {
    const appliance = appliances.find((a) => a.id === id);
    if (!appliance) return;
    const known = getDecoderChoices(errorCodes, {}).brands.find(
      (b) => b.toLowerCase() === appliance.brand.toLowerCase(),
    );
    setCategory('');
    setBrand(known ?? '');
    setModel(known ? appliance.model : '');
    setErrorMsg(known ? '' : `No ${appliance.brand} codes are published yet.`);
  };

  const handleSubmit = () => {
    if (!brand) return setErrorMsg('Choose the brand.');
    if (!code.trim()) return setErrorMsg('Enter the code shown on the display.');
    const [match] = lookupErrorCodes(errorCodes, { category, brand, code }).results;
    const params = new URLSearchParams();
    if (model.trim()) params.set('model', model.trim());
    if (!match && category) params.set('category', category);
    const nextQuery = params.toString();
    navigate(buildDecoderPath(brand, match?.code ?? code.trim()) + (nextQuery ? `?${nextQuery}` : ''));
  };

  return {
    appliances: isAuthenticated ? appliances : [],
    chooseAppliance,
    choices,
    category,
    chooseCategory,
    brand,
    chooseBrand,
    model,
    setModel,
    code,
    setCode,
    errorMsg,
    handleSubmit,
    quickSearch,
    setQuickSearch,
    quickResults: lookupErrorCodes(errorCodes, { search: quickSearch }).results,
  };
}
