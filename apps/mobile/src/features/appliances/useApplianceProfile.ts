import { useEffect, useState } from 'react';

import {
  calculateEstimatedWarrantyEnd,
  type ReminderItem,
  type RepairStatus,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { ClaimStatusValue, MobileProfileTab } from './appliances.types';

const toClaimStatus = (value?: string): ClaimStatusValue =>
  value === 'submitted' || value === 'approved' || value === 'denied' ? value : 'none';

export type MobileReminderTarget = 'warranty' | 'return_window';

export function useApplianceProfile(applianceId: string) {
  const {
    appliances = [],
    purchases = [],
    maintenance = [],
    documents = [],
    repairs = [],
    issues = [],
    reminders = [],
    updateAppliance,
    updateApplianceStatus,
    upsertWarranty,
    upsertReturnWindow,
    addReminder,
    triggerTestReminder,
    addMaintenanceTask,
    updateMaintenanceStatus,
    addIssue,
    toggleIssueResolved,
    addRepair,
    updateRepairStatus,
  } = useHomeKeepDataStore();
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
  const [careDueDate, setCareDueDate] = useState(new Date().toISOString().slice(0, 10));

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

    const today = new Date().toISOString().slice(0, 10);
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
  const applianceCare = appliance
    ? maintenance.filter((m) => m.applianceId === appliance.id)
    : [];
  const applianceDocs = appliance ? documents.filter((d) => d.applianceId === appliance.id) : [];
  const applianceRepairs = appliance ? repairs.filter((r) => r.applianceId === appliance.id) : [];
  const applianceIssues = appliance ? issues.filter((i) => i.applianceId === appliance.id) : [];
  const applianceReminders = appliance
    ? reminders.filter((r) => r.applianceId === appliance.id)
    : [];

  const handleSaveProfile = () => {
    if (!appliance || !editName.trim() || !editBrand.trim() || !editModel.trim()) return;
    updateAppliance(appliance.id, {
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
  };

  const handleApplyWarrantyDuration = (months: number) => {
    setWDurationMonths(String(months));
    const start = wStartDate.trim() || new Date().toISOString().slice(0, 10);
    setWEndDate(calculateEstimatedWarrantyEnd(start, months));
    setWIsEstimated(true);
  };

  const handleEndDateManualChange = (val: string) => {
    setWEndDate(val);
    setWIsEstimated(false);
  };

  const handleSaveWarranty = () => {
    if (!appliance || !wProvider.trim() || !wStartDate.trim() || !wEndDate.trim()) return;
    upsertWarranty(appliance.id, {
      provider: wProvider.trim(),
      isExtended: wExtended,
      startDate: wStartDate.trim(),
      endDate: wEndDate.trim(),
      isEstimatedEnd: wIsEstimated,
      state: 'active',
      termsNote: wTerms.trim() || undefined,
      claimStatus: wClaimStatus,
      claimReference: wClaimRef.trim() || undefined,
    });
    setEditingWarranty(false);
    setFeedbackMsg('Warranty coverage saved.');
  };

  const handleSaveReturnWindow = () => {
    if (!appliance || !rDeadlineDate.trim()) return;
    const primaryPurchase = appliancePurchases[0];
    upsertReturnWindow(appliance.id, {
      purchaseId: primaryPurchase?.id ?? `pur-${appliance.id}`,
      deadlineDate: rDeadlineDate.trim(),
      sellerPolicyNote: rPolicyNote.trim() || undefined,
      state: 'open',
    });
    setEditingReturn(false);
    setFeedbackMsg('Separate return deadline updated.');
  };

  const handleScheduleReminder = () => {
    if (!appliance) return;
    const targetDate =
      remTarget === 'return_window'
        ? (appliance.returnWindow?.deadlineDate ?? new Date().toISOString().slice(0, 10))
        : (appliance.warranty?.endDate ?? new Date().toISOString().slice(0, 10));
    const rem = addReminder({
      applianceId: appliance.id,
      recordType: remTarget,
      title: `${appliance.name}: ${remTarget === 'return_window' ? 'Return Deadline' : 'Warranty Expiry'} (${remLeadDays}d notice)`,
      targetDate,
      leadDays: remLeadDays,
      channel: remChannel,
    });
    setFeedbackMsg(`Scheduled ${rem.channel} reminder (${rem.leadDays}d before ${targetDate}).`);
  };

  const handleTestReminder = (reminderId?: string) => {
    setFeedbackMsg(triggerTestReminder(reminderId));
  };

  const handleToggleCareDone = (taskId: string, currentStatus: string) => {
    updateMaintenanceStatus(taskId, currentStatus === 'completed' ? 'upcoming' : 'completed');
  };

  const handleAddCare = () => {
    if (!appliance || !careTitle.trim()) return;
    addMaintenanceTask({
      applianceId: appliance.id,
      applianceName: appliance.name,
      title: careTitle.trim(),
      dueDate: careDueDate.trim() || new Date().toISOString().slice(0, 10),
      repeatIntervalDays: 180,
      status: 'upcoming',
      estimatedCost: 0,
      currency: user?.preferredCurrency ?? 'USD',
    });
    setCareTitle('');
    setFeedbackMsg('Maintenance task added.');
  };

  const handleAddRepair = () => {
    if (!appliance || !techName.trim() || !diagnosis.trim()) return;
    const labour = Number(labourCost) || 0;
    const parts = Number(partsCost) || 0;
    const total = labour + parts;
    const components = replacedParts
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    addRepair({
      applianceId: appliance.id,
      technicianName: techName.trim(),
      technicianContact: techContact.trim() || undefined,
      visitDate: new Date().toISOString().slice(0, 10),
      problem: diagnosis.trim(),
      diagnosis: diagnosis.trim(),
      labourCost: labour,
      partsCost: parts,
      totalCost: total,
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
  };

  const handleAddIssue = () => {
    if (!appliance || !issueSymptoms.trim()) return;
    addIssue({
      applianceId: appliance.id,
      symptoms: issueSymptoms.trim(),
      reportedDate: new Date().toISOString().slice(0, 10),
      status: 'open',
    });
    setIssueSymptoms('');
    setFeedbackMsg('Issue logged to appliance.');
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
