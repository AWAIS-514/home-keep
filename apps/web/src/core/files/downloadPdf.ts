import { buildPdf, canWritePdf, type ReportDocument } from '@homekeep/shared';

import { downloadBlob } from './downloadFile';
import { printReport } from './printReport';

/** Says whether a file was downloaded; if not, the print window was opened instead. */
export function downloadPdf(fileName: string, report: ReportDocument): boolean {
  if (!canWritePdf(report)) {
    printReport(report);
    return false;
  }
  downloadBlob(fileName, new Blob([buildPdf(report)], { type: 'application/pdf' }));
  return true;
}
