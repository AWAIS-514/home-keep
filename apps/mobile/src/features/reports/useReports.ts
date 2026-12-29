import Share from 'react-native-share';

import { useReports as useFeatureReports } from '@homekeep/features/native';

export function useReports() {
  const vm = useFeatureReports();

  const handleExportCsv = async () => {
    const rows = [
      'Appliance,Brand,Purchase,Repairs,Care,Total,Currency',
      ...vm.breakdown.map(
        (b) =>
          `"${b.name}","${b.brand}",${b.purchase},${b.repairs},${b.care},${b.total},${vm.currency}`,
      ),
    ].join('\n');

    await Share.open({
      title: 'HomeKeep Ownership Cost CSV',
      message: rows,
    }).catch(() => undefined);
  };

  return { ...vm, handleExportCsv };
}
