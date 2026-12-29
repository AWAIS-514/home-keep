import { useEffect, useState } from 'react';

import {
  type ApplianceStatus,
  calculateEstimatedWarrantyEnd,
  getTodayIso,
  type HomeKeepServices,
  type ReminderItem,
  type RepairStatus,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';
import type {
  ClaimStatusValue,
  MobileProfileTab,
  MobileReminderTarget,
} from '../types/appliance-profile.types';
import { toRepairInput } from '../helpers/to-repair-input.helper';

const toClaimStatus = (value?: string): ClaimStatusValue =>
  value === 'submitted' || value === 'approved' || value === 'denied' ? value : 'none';

export function useApplianceProfile(
  applianceId: string,
  services: HomeKeepServices,
  run: ServiceRun,
) {
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const documents = useHomeKeepDataStore((s) => s.documents);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const issues = useHomeKeepDataStore((s) => s.issues);
  const reminders = useHomeKeepDataStore((s) => s.reminders);
  const user = useAuthStore((s) => s.user);

  const appliance = appliances.find((a) => a.id === applianceId);

  const [tab, setTab] = useState<MobileProfileTab>('coverage');
  const [editingProfile, setEditingProfile] = useState(false);

  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editBrand, setEditBrand] = useState('');
  const [editModel, setEditModel] = useState('');
  const [editSerial, setEditSerial] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [editInstallDate, setEditInstallDate] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const [editingWarranty, setEditingWarranty] = useState(false);
  const [wProvider, setWProvider] = useState('');
  const [wExtended, setWExtended] = useState(false);
  const [wStartDate, setWStartDate] = useState('');
  const [wDurationMonths, setWDurationMonths] = useState('12');
  const [wEndDate, setWEndDate] = useState('');
  const [wIsEstimated, setWIsEstimated] = useState(true);
  const [wTerms, setWTerms] = useState('');
  const [wClaimStatus, setWClaimStatus] = useState<ClaimStatusValue>('none');
  const [wClaimRef, setWClaimRef] = useState('');

  const [editingReturn, setEditingReturn] = useState(false);
  const [rDeadlineDate, setRDeadlineDate] = useState('');
  const [rPolicyNote, setRPolicyNote] = useState('');

  const [remTarget, setRemTarget] = useState<MobileReminderTarget>('return_window');
  const [remLeadDays, setRemLeadDays] = useState(7);
  const [remChannel, setRemChannel] = useState<ReminderItem['channel']>('in_app');

  const [careTitle, setCareTitle] = useState('');
  const [careDueDate, setCareDueDate] = useState(getTodayIso());

  const [techName, setTechName] = useState('');
  const [techContact, setTechContact] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [labourCost, setLabourCost] = useState('');
  const [partsCost, setPartsCost] = useState('');
  const [replacedParts, setReplacedParts] = useState('');
  const [repairStatus, setRepairStatus] = useState<RepairStatus>('repaired');
  const [issueSymptoms, setIssueSymptoms] = useState('');

  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    if (!appliance) return;
    setEditName(appliance.name);
    setEditCategory(appliance.category);
    setEditBrand(appliance.brand);
    setEditModel(appliance.model);
    setEditSerial(appliance.serialNumber ?? '');
    setEditRoom(appliance.roomLocation);
    setEditInstallDate(appliance.installationDate ?? '');
    setEditNotes(appliance.notes ?? '');

    const today = getTodayIso();
    setWProvider(appliance.warranty?.provider ?? 'Manufacturer Standard Warranty');
    setWExtended(appliance.warranty?.isExtended ?? false);
    const start = appliance.warranty?.startDate ?? appliance.purchaseDate ?? today;
    setWStartDate(start);
    setWEndDate(appliance.warranty?.endDate ?? calculateEstimatedWarrantyEnd(start, 12));
    setWIsEstimated(appliance.warranty?.isEstimatedEnd ?? true);
    setWTerms(appliance.warranty?.termsNote ?? '');
    setWClaimStatus(toClaimStatus(appliance.warranty?.claimStatus));
    setWClaimRef(appliance.warranty?.claimReference ?? '');

    setRDeadlineDate(appliance.returnWindow?.deadlineDate ?? today);
    setRPolicyNote(appliance.returnWindow?.sellerPolicyNote ?? '');
  }, [appliance?.id]);

  const appliancePurchases = appliance
    ? purchases.filter((p) => p.linkedApplianceIds.includes(appliance.id) && !p.archived)
    : [];
  const applianceCare = appliance ? maintenance.filter((m) => m.applianceId === appliance.id) : [];
  const applianceDocs = appliance ? documents.filter((d) => d.applianceId === appliance.id) : [];
  const applianceRepairs = appliance ? repairs.filter((r) => r.applianceId === appliance.id) : [];
  const applianceIssues = appliance ? issues.filter((i) => i.applianceId === appliance.id) : [];
  const applianceReminders = appliance
    ? reminders.filter((r) => r.applianceId === appliance.id)
    : [];

  const handleSaveProfile = () => {
    if (!appliance || !editName.trim() || !editBrand.trim() || !editModel.trim()) return;
    void run(async () => {
      await services.appliances.update(appliance.id, {
        name: editName.trim(),
        category: editCategory.trim() || 'Appliance',
        brand: editBrand.trim(),
        model: editModel.trim(),
        serialNumber: editSerial.trim() || undefined,
        roomLocation: editRoom.trim() || 'Home',
        installationDate: editInstallDate.trim() || undefined,
        notes: editNotes.trim() || undefined,
      });
      setEditingProfile(false);
      setFeedbackMsg('Appliance profile updated.');
    });
  };

  const handleApplyWarrantyDuration = (months: number) => {
    setWDurationMonths(String(months));
    const start = wStartDate.trim() || getTodayIso();
    setWEndDate(calculateEstimatedWarrantyEnd(start, months));
    setWIsEstimated(true);
  };

  const handleEndDateManualChange = (val: string) => {
    setWEndDate(val);
    setWIsEstimated(false);
  };

  const handleSaveWarranty = () => {
    if (!appliance || !wProvider.trim() || !wStartDate.trim() || !wEndDate.trim()) return;
    void run(async () => {
      await services.appliances.saveWarranty(appliance.id, {
        provider: wProvider.trim(),
        isExtended: wExtended,
        startDate: wStartDate.trim(),
        endDate: wEndDate.trim(),
        isEstimatedEnd: wIsEstimated,
        termsNote: wTerms.trim() || undefined,
        claimStatus: wClaimStatus,
        claimReference: wClaimRef.trim() || undefined,
      });
      setEditingWarranty(false);
      setFeedbackMsg('Warranty coverage saved.');
    });
  };

  const handleSaveReturnWindow = () => {
    if (!appliance || !rDeadlineDate.trim()) return;
    void run(async () => {
      await services.appliances.saveReturnWindow(appliance.id, {
        deadlineDate: rDeadlineDate.trim(),
        sellerPolicyNote: rPolicyNote.trim() || undefined,
      });
      setEditingReturn(false);
      setFeedbackMsg('Separate return deadline updated.');
    });
  };

  const handleScheduleReminder = () => {
    if (!appliance) return;
    const targetDate =
      remTarget === 'return_window'
        ? (appliance.returnWindow?.deadlineDate ?? getTodayIso())
        : (appliance.warranty?.endDate ?? getTodayIso());
    void run(async () => {
      await services.reminders.create({
        applianceId: appliance.id,
        recordType: remTarget,
        leadDays: remLeadDays,
        channel: remChannel,
      });
      setFeedbackMsg(`Scheduled ${remChannel} reminder (${remLeadDays}d before ${targetDate}).`);
    });
  };

  const handleTestReminder = (_reminderId?: string) => {
    void run(async () => {
      await services.reminders.sendTest();
      setFeedbackMsg('Test reminder delivered.');
    });
  };

  const handleToggleCareDone = (taskId: string, currentStatus: string) => {
    void run(async () => {
      if (currentStatus === 'completed') await services.maintenance.reopen(taskId);
      else {
        const task = maintenance.find((item) => item.id === taskId);
        await services.maintenance.complete(taskId, {
          date: getTodayIso(),
          cost: task?.estimatedCost ?? 0,
        });
      }
    });
  };

  const handleAddCare = () => {
    if (!appliance || !careTitle.trim()) return;
    void run(async () => {
      await services.maintenance.create({
        applianceId: appliance.id,
        title: careTitle.trim(),
        dueDate: careDueDate.trim() || getTodayIso(),
        repeatIntervalDays: 180,
        estimatedCost: 0,
        currency: user?.preferredCurrency ?? 'USD',
      });
      setCareTitle('');
      setFeedbackMsg('Maintenance task added.');
    });
  };

  const handleAddRepair = () => {
    if (!appliance || !techName.trim() || !diagnosis.trim()) return;
    const labour = Number(labourCost) || 0;
    const parts = Number(partsCost) || 0;
    const components = replacedParts
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    void run(async () => {
      await services.repairs.create({
        applianceId: appliance.id,
        technicianName: techName.trim(),
        technicianContact: techContact.trim() || undefined,
        visitDate: getTodayIso(),
        problem: diagnosis.trim(),
        diagnosis: diagnosis.trim(),
        labourCost: labour,
        partsCost: parts,
        currency: user?.preferredCurrency ?? 'USD',
        replacedComponents: components,
        status: repairStatus,
      });
      setTechName('');
      setTechContact('');
      setDiagnosis('');
      setLabourCost('');
      setPartsCost('');
      setReplacedParts('');
      setFeedbackMsg('Repair record logged.');
    });
  };

  const handleAddIssue = () => {
    if (!appliance || !issueSymptoms.trim()) return;
    void run(async () => {
      await services.issues.create({
        applianceId: appliance.id,
        symptoms: issueSymptoms.trim(),
        reportedDate: getTodayIso(),
        status: 'open',
      });
      setIssueSymptoms('');
      setFeedbackMsg('Issue logged to appliance.');
    });
  };

  const updateApplianceStatus = (_id: string, status: ApplianceStatus) => {
    if (!appliance) return;
    void run(async () => {
      await services.appliances.setStatus(appliance.id, status);
    });
  };

  const updateRepairStatus = (id: string, status: RepairStatus) => {
    const repair = repairs.find((item) => item.id === id);
    if (!repair) return;
    void run(async () => {
      await services.repairs.update(id, toRepairInput(repair, status));
    });
  };

  const toggleIssueResolved = (id: string) => {
    void run(async () => {
      await services.issues.toggleResolved(id);
    });
  };

  return {
    appliance,
    appliancePurchases,
    applianceCare,
    applianceDocs,
    applianceRepairs,
    applianceIssues,
    applianceReminders,
    tab,
    setTab,
    editingProfile,
    setEditingProfile,
    editName,
    setEditName,
    editCategory,
    setEditCategory,
    editBrand,
    setEditBrand,
    editModel,
    setEditModel,
    editSerial,
    setEditSerial,
    editRoom,
    setEditRoom,
    editInstallDate,
    setEditInstallDate,
    editNotes,
    setEditNotes,
    editingWarranty,
    setEditingWarranty,
    wProvider,
    setWProvider,
    wExtended,
    setWExtended,
    wStartDate,
    setWStartDate,
    wDurationMonths,
    wEndDate,
    handleEndDateManualChange,
    wIsEstimated,
    wTerms,
    setWTerms,
    wClaimStatus,
    setWClaimStatus,
    wClaimRef,
    setWClaimRef,
    editingReturn,
    setEditingReturn,
    rDeadlineDate,
    setRDeadlineDate,
    rPolicyNote,
    setRPolicyNote,
    remTarget,
    setRemTarget,
    remLeadDays,
    setRemLeadDays,
    remChannel,
    setRemChannel,
    careTitle,
    setCareTitle,
    careDueDate,
    setCareDueDate,
    techName,
    setTechName,
    techContact,
    setTechContact,
    diagnosis,
    setDiagnosis,
    labourCost,
    setLabourCost,
    partsCost,
    setPartsCost,
    replacedParts,
    setReplacedParts,
    repairStatus,
    setRepairStatus,
    issueSymptoms,
    setIssueSymptoms,
    feedbackMsg,
    updateApplianceStatus,
    updateRepairStatus,
    toggleIssueResolved,
    handleAddIssue,
    handleSaveProfile,
    handleApplyWarrantyDuration,
    handleSaveWarranty,
    handleSaveReturnWindow,
    handleScheduleReminder,
    handleTestReminder,
    handleToggleCareDone,
    handleAddCare,
    handleAddRepair,
  };
}
