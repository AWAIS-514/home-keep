import { buildCsv, type CsvCell } from '@homekeep/shared';

import { downloadBlob } from './downloadFile';

export function downloadCsv(fileName: string, rows: CsvCell[][]): void {
  // The mark at the start makes Excel read letters such as é or Urdu text correctly.
  downloadBlob(fileName, new Blob([`\uFEFF${buildCsv(rows)}`], { type: 'text/csv;charset=utf-8' }));
}
