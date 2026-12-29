import type { Repair, RepairInput, RepairStatus } from '@homekeep/shared';

export function toRepairInput(repair: Repair, status: RepairStatus = repair.status): RepairInput {
  return {
    applianceId: repair.applianceId,
    issueId: repair.issueId,
    problem: repair.problem || repair.diagnosis || 'Repair',
    technicianName: repair.technicianName,
    technicianContact: repair.technicianContact,
    diagnosis: repair.diagnosis,
    notes: repair.notes,
    visitDate: repair.visitDate,
    labourCost: repair.labourCost,
    partsCost: repair.partsCost,
    otherCost: repair.otherCost,
    currency: repair.currency,
    replacedComponents: repair.replacedComponents,
    status,
  };
}
