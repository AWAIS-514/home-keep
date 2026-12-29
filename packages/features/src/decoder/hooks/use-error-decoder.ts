import { useMemo, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import {
  getTodayIso,
  type HomeKeepServices,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';

export type DecoderPickerField = 'category' | 'brand' | 'model';

export function useErrorDecoder(services: HomeKeepServices, run: ServiceRun) {
  const errorCodes = useHomeKeepDataStore((s) => s.errorCodes);
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const issues = useHomeKeepDataStore((s) => s.issues);

  const pickerSheetRef = useRef<BottomSheetModal | null>(null);
  const [pickerField, setPickerField] = useState<DecoderPickerField>('category');
  const [category, setCategory] = useState<string>('All');
  const [brand, setBrand] = useState<string>('All');
  const [model, setModel] = useState<string>('All');
  const [codeQuery, setCodeQuery] = useState('');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(errorCodes.map((e) => e.category)))],
    [errorCodes],
  );

  const brands = useMemo(() => {
    const scoped =
      category === 'All' ? errorCodes : errorCodes.filter((e) => e.category === category);
    return ['All', ...Array.from(new Set(scoped.map((e) => e.brand)))];
  }, [category, errorCodes]);

  const models = useMemo(() => {
    const scoped = errorCodes.filter(
      (e) =>
        (category === 'All' || e.category === category) &&
        (brand === 'All' || e.brand === brand) &&
        Boolean(e.model),
    );
    return ['All', ...Array.from(new Set(scoped.map((e) => e.model!)))];
  }, [brand, category, errorCodes]);

  const openPicker = (field: DecoderPickerField) => {
    setPickerField(field);
    pickerSheetRef.current?.present();
  };

  const closePicker = () => {
    pickerSheetRef.current?.dismiss();
  };

  const selectCategory = (next: string) => {
    setCategory(next);
    setBrand('All');
    setModel('All');
  };

  const selectBrand = (next: string) => {
    setBrand(next);
    setModel('All');
  };

  const pickerOptions =
    pickerField === 'category' ? categories : pickerField === 'brand' ? brands : models;
  const pickerValue =
    pickerField === 'category' ? category : pickerField === 'brand' ? brand : model;

  const selectPickerValue = (val: string) => {
    if (pickerField === 'category') selectCategory(val);
    else if (pickerField === 'brand') selectBrand(val);
    else setModel(val);
    pickerSheetRef.current?.dismiss();
  };

  const activeResult = useMemo(() => {
    const q = codeQuery.trim().toLowerCase();
    return errorCodes.find((item) => {
      const catOk = category === 'All' || item.category === category;
      const brandOk = brand === 'All' || item.brand.toLowerCase() === brand.toLowerCase();
      const modelOk =
        model === 'All' || item.model === model || item.applicability === 'brand_agnostic';
      const codeOk =
        !q || item.code.toLowerCase().includes(q) || item.title.toLowerCase().includes(q);
      return catOk && brandOk && modelOk && codeOk;
    });
  }, [brand, category, codeQuery, errorCodes, model]);

  const savedIssue = activeResult
    ? issues.find(
        (iss) =>
          iss.errorCode === activeResult.code ||
          iss.symptoms.includes(`${activeResult.brand} ${activeResult.code}`),
      )
    : undefined;

  const handleSaveIssue = () => {
    if (!activeResult) return;
    const targetApp = appliances.find(
      (a) => a.brand.toLowerCase() === activeResult.brand.toLowerCase(),
    );
    void run(async () => {
      await services.issues.create({
        applianceId: targetApp?.id,
        errorCode: activeResult.code,
        symptoms: `${activeResult.brand} ${activeResult.code}: ${activeResult.title}`,
        reportedDate: getTodayIso(),
        status: 'open',
      });
      Alert.alert(
        'Issue Saved',
        `${activeResult.code} saved to ${targetApp?.name ?? activeResult.brand}.`,
      );
    });
  };

  const handleOpenManual = async () => {
    if (!activeResult?.manualUrl) return;
    const supported = await Linking.canOpenURL(activeResult.manualUrl).catch(() => false);
    if (supported) {
      await Linking.openURL(activeResult.manualUrl);
      return;
    }
    Alert.alert('Manual Link', activeResult.manualUrl);
  };

  const handleFeedback = (helpful: boolean) => {
    if (!activeResult) return;
    void run(async () => {
      await services.decoder.submitFeedback({
        errorCodeId: activeResult.id,
        helpful,
        note: helpful ? 'Helpful mobile result' : 'Reported inaccurate or outdated',
      });
      Alert.alert(
        'Feedback Recorded',
        helpful ? 'Thanks for confirming this guidance helped.' : 'Flagged for content review.',
      );
    });
  };

  const toggleIssueResolved = (id: string) => {
    void run(() => services.issues.toggleResolved(id));
  };

  return {
    pickerSheetRef,
    pickerField,
    pickerOptions,
    pickerValue,
    openPicker,
    closePicker,
    selectPickerValue,
    category,
    brand,
    model,
    codeQuery,
    setCodeQuery,
    activeResult,
    savedIssue,
    toggleIssueResolved,
    handleSaveIssue,
    handleOpenManual,
    handleFeedback,
  };
}
