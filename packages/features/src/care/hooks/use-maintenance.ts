import { useEffect, useState } from 'react';

import {
  getTodayIso,
  type HomeKeepServices,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';
import { type MaintenanceTemplateChoice } from '../maintenance-templates';
import { shiftDueDate } from '../helpers/shift-due-date.helper';

export function useMaintenance(services: HomeKeepServices, run: ServiceRun) {
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const currency = useAuthStore((s) => s.user?.preferredCurrency ?? 'USD');

  const [selectedApplianceId, setSelectedApplianceId] = useState(appliances[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(getTodayIso());
  const [repeatDays, setRepeatDays] = useState(90);
  const [estimatedCost, setEstimatedCost] = useState('0');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (selectedApplianceId && appliances.some((a) => a.id === selectedApplianceId)) return;
    setSelectedApplianceId(appliances[0]?.id ?? '');
  }, [appliances, selectedApplianceId]);

  const applyTemplate = (tpl: MaintenanceTemplateChoice) => {
    setTitle(tpl.title);
    setRepeatDays(tpl.intervalDays);
    setEstimatedCost(String(tpl.estimatedCost));
  };

  const handleAdd = (): boolean => {
    if (!title.trim()) return false;
    const app = appliances.find((a) => a.id === selectedApplianceId) ?? appliances[0];
    if (!app) return false;
    void run(async () => {
      await services.maintenance.create({
        applianceId: app.id,
        title: title.trim(),
        description: notes.trim() || undefined,
        dueDate: dueDate.trim() || getTodayIso(),
        repeatIntervalDays: repeatDays,
        estimatedCost: Number(estimatedCost) || 0,
        currency,
      });
      setTitle('');
      setNotes('');
      setEstimatedCost('0');
    });
    return true;
  };

  const handleReschedule30 = (id: string, currentDue: string) => {
    const nextDue = shiftDueDate(currentDue, 30);
    if (!nextDue) return;
    void run(async () => {
      await services.maintenance.reschedule(id, nextDue);
    });
  };

  const updateMaintenanceStatus = (id: string, status: string) => {
    void run(async () => {
      if (status === 'upcoming') {
        await services.maintenance.reopen(id);
        return;
      }
      if (status === 'skipped') {
        await services.maintenance.skip(id, {});
        return;
      }
      const task = maintenance.find((item) => item.id === id);
      await services.maintenance.complete(id, {
        date: getTodayIso(),
        cost: task?.estimatedCost ?? 0,
      });
    });
  };

  return {
    maintenance,
    appliances,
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
