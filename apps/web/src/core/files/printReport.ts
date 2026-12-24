import { formatReportCell, type ReportDocument } from '@homekeep/shared';

const PRINT_STYLES = `
  body { font: 12px/1.5 system-ui, sans-serif; color: #1c1e1e; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 15px; margin: 24px 0 6px; }
  p { margin: 0 0 4px; color: #5c5e5c; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 5px 8px 5px 0; border-bottom: 1px solid #ccc; text-align: start; vertical-align: top; }
  tr { break-inside: avoid; }
`;

/** Opens the print window, where the browser itself can save a PDF in any script. */
export function printReport(report: ReportDocument): void {
  const frame = document.createElement('iframe');
  frame.title = report.title;
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
  document.body.append(frame);
  const page = frame.contentDocument;
  const view = frame.contentWindow;
  if (!page || !view) return frame.remove();

  const add = (parent: HTMLElement, tag: string, text: string = ''): HTMLElement => {
    const element = page.createElement(tag);
    // Set as text, so nothing a person typed can run as HTML.
    element.textContent = text;
    parent.append(element);
    return element;
  };

  page.title = report.title;
  add(page.head, 'style', PRINT_STYLES);
  add(page.body, 'h1', report.title);
  [...report.details, report.note].forEach((line) => add(page.body, 'p', line));
  report.tables.forEach((table) => {
    add(page.body, 'h2', table.title);
    if (table.rows.length === 0) return void add(page.body, 'p', 'Nothing recorded.');
    const columns = table.columns
      .map((column, index) => ({ ...column, index }))
      .filter((column) => !column.isCsvOnly);
    const grid = add(page.body, 'table');
    const head = add(add(grid, 'thead'), 'tr');
    columns.forEach((column) => add(head, 'th', column.label));
    const body = add(grid, 'tbody');
    table.rows.forEach((row) => {
      const line = add(body, 'tr');
      columns.forEach((column) => {
        add(line, 'td', formatReportCell(column, row, table)).dir = 'auto';
      });
    });
  });

  view.addEventListener('afterprint', () => frame.remove());
  view.focus();
  view.print();
}
