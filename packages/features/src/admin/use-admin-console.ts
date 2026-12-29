import { useState } from 'react';
import { Alert } from 'react-native';

import {
  getTodayIso,
  type HomeKeepServices,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { ServiceRun } from '../service-run.types';
import type { AdminTab } from './admin-tab.types';

export function useAdminConsole(services: HomeKeepServices, run: ServiceRun) {
  const categories = useHomeKeepDataStore((s) => s.categories);
  const brands = useHomeKeepDataStore((s) => s.brands);
  const models = useHomeKeepDataStore((s) => s.models);
  const errorCodes = useHomeKeepDataStore((s) => s.errorCodes);
  const feedback = useHomeKeepDataStore((s) => s.feedback);
  const auditLogs = useHomeKeepDataStore((s) => s.auditLogs);

  const [tab, setTab] = useState<AdminTab>('catalog');
  const [newCategory, setNewCategory] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newModel, setNewModel] = useState('');

  const [codeCategory, setCodeCategory] = useState(categories[0] ?? 'Washing Machine');
  const [codeBrand, setCodeBrand] = useState(brands[0] ?? 'Samsung');
  const [codeModel, setCodeModel] = useState('');
  const [codeValue, setCodeValue] = useState('');
  const [codeTitle, setCodeTitle] = useState('');
  const [codeExplanation, setCodeExplanation] = useState('');

  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    void run(async () => {
      await services.decoder.addCategory(newCategory.trim());
      setNewCategory('');
    });
  };

  const handleAddBrand = () => {
    if (!newBrand.trim()) return;
    void run(async () => {
      await services.decoder.addBrand(newBrand.trim());
      setNewBrand('');
    });
  };

  const handleAddModel = () => {
    if (!newModel.trim()) return;
    void run(async () => {
      await services.decoder.addModel(newModel.trim());
      setNewModel('');
    });
  };

  const handlePublishCode = () => {
    if (!codeValue.trim() || !codeTitle.trim()) return;
    void run(async () => {
      await services.decoder.publish({
        category: codeCategory.trim() || 'Appliance',
        brand: codeBrand.trim() || 'Generic',
        model: codeModel.trim() || undefined,
        code: codeValue.trim().toUpperCase(),
        title: codeTitle.trim(),
        explanation: codeExplanation.trim() || codeTitle.trim(),
        severity: 'medium',
        applicability: codeModel.trim() ? 'exact_model' : 'brand_agnostic',
        possibleCauses: ['Consult manufacturer service documentation'],
        safeChecks: [
          {
            id: `chk-${Date.now()}`,
            sequence: 1,
            instruction: 'Power cycle the appliance and inspect external connections.',
            requiresQualifiedTechnician: false,
          },
        ],
        escalationGuidance: 'Contact a qualified service technician if the code persists.',
        sourceReference: 'Admin Editorial Review',
        lastReviewedDate: getTodayIso(),
      });
      setCodeModel('');
      setCodeValue('');
      setCodeTitle('');
      setCodeExplanation('');
      Alert.alert('Published', 'Error code published to public knowledge base.');
    });
  };

  return {
    tab,
    setTab,
    categories,
    brands,
    models,
    errorCodes,
    feedback,
    auditLogs,
    newCategory,
    setNewCategory,
    newBrand,
    setNewBrand,
    newModel,
    setNewModel,
    codeCategory,
    setCodeCategory,
    codeBrand,
    setCodeBrand,
    codeModel,
    setCodeModel,
    codeValue,
    setCodeValue,
    codeTitle,
    setCodeTitle,
    codeExplanation,
    setCodeExplanation,
    handleAddCategory,
    handleAddBrand,
    handleAddModel,
    handlePublishCode,
  };
}
