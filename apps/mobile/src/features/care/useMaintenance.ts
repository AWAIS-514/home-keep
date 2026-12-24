import { useRef, useState } from 'react';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import { useAuthStore, useHomeKeepDataStore } from '@homekeep/shared';

export const MAINTENANCE_TEMPLATES = [
  { title: 'Clean washer drain filter', intervalDays: 90, estimatedCost: 0 },
  { title: 'Replace fridge water filter', intervalDays: 180, estimatedCost: 49 },
  { title: 'Descale dishwasher cycle', intervalDays: 30, estimatedCost: 14 },
  { title: 'Vacuum condenser coils', intervalDays: 180, estimatedCost: 0 },
] as const;

export function useMaintenance() {
  const {
    maintenance = [],
    appliances = [],
    addMaintenanceTask,
    updateMaintenanceStatus,
    rescheduleMaintenanceTask,
  } = useHomeKeepDataStore();
  const currency = useAuthStore((s) => s.user?.preferredCurrency ?? 'USD');

  const addSheetRef = useRef<BottomSheetModal | null>(null);
  const [selectedApplianceId, setSelectedApplianceId] = useState(appliances[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [repeatDays, setRepeatDays] = useState(90);
  const [estimatedCost, setEstimatedCost] = useState('0');
  const [notes, setNotes] = useState('');

  const openAddSheet = () => {
    addSheetRef.current?.present();
  };

  const closeAddSheet = () => {
    addSheetRef.current?.dismiss();
  };

  const applyTemplate = (tpl: (typeof MAINTENANCE_TEMPLATES)[number]) => {
    setTitle(tpl.title);
    setRepeatDays(tpl.intervalDays);
    setEstimatedCost(String(tpl.estimatedCost));
    addSheetRef.current?.present();
  };

  const handleAdd = () => {
    if (!title.trim()) return;
    const app = appliances.find((a) => a.id === selectedApplianceId) ?? appliances[0];
    if (!app) return;
    addMaintenanceTask({
      applianceId: app.id,
      applianceName: app.name,
      title: title.trim(),
      dueDate: dueDate.trim() || new Date().toISOString().slice(0, 10),
      repeatIntervalDays: repeatDays,
      status: 'upcoming',
      estimatedCost: Number(estimatedCost) || 0,
      currency,
      notes: notes.trim() || undefined,
    });
    setTitle('');
    setNotes('');
    setEstimatedCost('0');
    addSheetRef.current?.dismiss();
  };

  const handleReschedule30 = (id: string, currentDue: string) => {
    const d = new Date(`${currentDue}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return;
    d.setUTCDate(d.getUTCDate() + 30);
    rescheduleMaintenanceTask(id, d.toISOString().slice(0, 10), 'Rescheduled +30 days');
  };

  return {
    maintenance,
    appliances,
    addSheetRef,
    openAddSheet,
    closeAddSheet,
    selectedApplianceId,
    setSelectedApplianceId,
    title,
    setTitle,
    dueDate,
    setDueDate,
    repeatDays,
    setRepeatDays,
    estimatedCost,
    setEstimatedCost,
    notes,
    setNotes,
    applyTemplate,
    handleAdd,
    updateMaintenanceStatus,
    handleReschedule30,
  };
}
