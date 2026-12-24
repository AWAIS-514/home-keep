import type { ReportDocument, ReportTable } from './report';
import { formatReportCell } from './report';

// A small PDF writer for text tables on A4, so exporting needs no extra library.
const PAGE = { width: 595, height: 842, margin: 40 };
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2;
const CELL_GAP = 8;
const INK = '0.11 0.12 0.12';
const MUTED = '0.36 0.37 0.36';
const RULE = '0.8 0.8 0.78';

/** Widths of the characters 32–126 in Helvetica, in thousandths of the font size. */
const HELVETICA_WIDTHS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667,
  611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667,
  667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500,
  222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];

/** Characters 128–159 of the encoding that the built-in PDF fonts use. */
const EXTRA_CHARACTERS = '€\0‚ƒ„…†‡ˆ‰Š‹Œ\0Ž\0\0‘’“”•–—˜™š›œ\0žŸ';

const simplify = (text: string): string =>
  text
    .normalize('NFC')
    .replace(/[\s\u2007\u202f]+/g, ' ')
    .replace(/[\u2010\u2011\u2212]/g, '-')
    .replace(/[\u200e\u200f]/g, '');

/** The byte for a character, or null when the font has no such letter. */
function toByte(character: string): number | null {
  const code = character.codePointAt(0) ?? 0;
  if ((code >= 32 && code <= 126) || (code >= 160 && code <= 255)) return code;
  const extra = code > 0 ? EXTRA_CHARACTERS.indexOf(character) : -1;
  return extra >= 0 ? 128 + extra : null;
}

const measure = (text: string, size: number): number =>
  ([...text].reduce((sum, c) => sum + (HELVETICA_WIDTHS[(c.codePointAt(0) ?? 0) - 32] ?? 556), 0) *
    size) /
  1000;

function wrap(text: string, width: number, size: number): string[] {
  const lines: string[] = [];
  let line = '';
  const push = () => {
    if (line) lines.push(line);
    line = '';
  };
  text.split(' ').forEach((word) => {
    if (line && measure(`${line} ${word}`, size) > width) push();
    if (measure(word, size) <= width) {
      line = line ? `${line} ${word}` : word;
      return;
    }
    // A word longer than the column, such as an order number, is cut.
    [...word].forEach((character) => {
      if (measure(line + character, size) > width) push();
      line += character;
    });
  });
  push();
  return lines.length ? lines : [''];
}

const escapeText = (text: string): string =>
  [...text]
    .map((character) => {
      const byte = toByte(character) ?? 63;
      if ('()\\'.includes(character)) return `\\${character}`;
      return byte < 127 ? character : `\\${byte.toString(8)}`;
    })
    .join('');

class PageWriter {
  readonly pages: string[][] = [];
  private y = 0;

  constructor() {
    this.addPage();
  }

  addPage(): void {
    this.pages.push([]);
    this.y = PAGE.height - PAGE.margin;
  }

  /** Starts a new page when this much height is not left. Says whether it did. */
  reserve(height: number): boolean {
    if (this.y - height >= PAGE.margin + 16) return false;
    this.addPage();
    return true;
  }

  skip(height: number): void {
    this.y -= height;
  }

  text(text: string, x: number, size: number, { isBold = false, color = INK } = {}): void {
    this.draw(
      `BT ${color} rg /${isBold ? 'F2' : 'F1'} ${size} Tf ${x.toFixed(2)} ${(this.y - size).toFixed(2)} Td (${escapeText(text)}) Tj ET`,
    );
  }

  rule(): void {
    const right = PAGE.width - PAGE.margin;
    this.draw(
      `${RULE} RG 0.6 w ${PAGE.margin} ${this.y.toFixed(2)} m ${right} ${this.y.toFixed(2)} l S`,
    );
  }

  paragraph(text: string, size: number, style?: { isBold?: boolean; color?: string }): void {
    // Bold letters are a little wider than the widths measured here.
    const width = CONTENT_WIDTH * (style?.isBold ? 0.92 : 1);
    wrap(simplify(text), width, size).forEach((line) => {
      this.reserve(size * 1.4);
      this.text(line, PAGE.margin, size, style);
      this.skip(size * 1.4);
    });
  }

  private draw(operator: string): void {
    this.pages[this.pages.length - 1]?.push(operator);
  }
}

function writeTable(writer: PageWriter, table: ReportTable): void {
  const size = 9;
  const lineHeight = 12;
  const columns = table.columns
    .map((column, index) => ({ ...column, index }))
    .filter((column) => !column.isCsvOnly);
  const totalWeight = columns.reduce((sum, c) => sum + (c.weight ?? 1), 0);
  let x = PAGE.margin;
  const cells = columns.map((column) => {
    const width = (CONTENT_WIDTH * (column.weight ?? 1)) / totalWeight;
    const cell = { ...column, x, width: width - CELL_GAP };
    x += width;
    return cell;
  });

  const writeRow = (texts: string[], color: string): void => {
    const lines = cells.map((cell, i) => wrap(simplify(texts[i] ?? ''), cell.width, size));
    const height = Math.max(...lines.map((l) => l.length)) * lineHeight;
    for (let row = 0; row * lineHeight < height; row += 1) {
      cells.forEach((cell, i) => {
        const text = lines[i]?.[row];
        if (!text) return;
        const isNumber = cell.kind === 'money';
        writer.text(text, isNumber ? cell.x + cell.width - measure(text, size) : cell.x, size, {
          color,
        });
      });
      writer.skip(lineHeight);
    }
    writer.skip(3);
    writer.rule();
    writer.skip(4);
  };
  const writeHead = () =>
    writeRow(
      cells.map((c) => c.label),
      MUTED,
    );

  writer.reserve(80);
  writer.skip(10);
  writer.paragraph(table.title, 12, { isBold: true });
  writer.skip(4);
  if (table.rows.length === 0) {
    writer.paragraph('Nothing recorded.', size, { color: MUTED });
    return;
  }
  writeHead();
  table.rows.forEach((row) => {
    const texts = cells.map((cell) => formatReportCell(cell, row, table));
    const lineCount = Math.max(
      ...cells.map((cell, i) => wrap(simplify(texts[i] ?? ''), cell.width, size).length),
    );
    if (writer.reserve(Math.min(lineCount * lineHeight + 7, 600))) writeHead();
    writeRow(texts, INK);
  });
}

/** False when the text has letters, such as Urdu or Arabic ones, that the PDF fonts lack. */
export function canWritePdf(report: ReportDocument): boolean {
  const texts = [
    report.title,
    ...report.details,
    report.note,
    ...report.tables.flatMap((table) => [
      table.title,
      ...table.columns.map((c) => c.label),
      ...table.rows.flatMap((row) =>
        table.columns.map((c, index) => formatReportCell({ ...c, index }, row, table)),
      ),
    ]),
  ];
  return texts.every((text) => [...simplify(text)].every((c) => toByte(c) !== null));
}

/** The bytes of a PDF file. Check `canWritePdf` first: unknown letters become question marks. */
export function buildPdf(report: ReportDocument): Uint8Array<ArrayBuffer> {
  const writer = new PageWriter();
  writer.paragraph(report.title, 18, { isBold: true });
  writer.skip(2);
  report.details.forEach((line) => writer.paragraph(line, 10, { color: MUTED }));
  writer.skip(4);
  writer.paragraph(report.note, 9, { color: MUTED });
  report.tables.forEach((table) => writeTable(writer, table));

  const { pages } = writer;
  const firstPageId = 5;
  const pageIds = pages.map((_, index) => firstPageId + index * 2);
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pages.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    ...pages.flatMap((operators, index) => {
      const footer = `BT ${MUTED} rg /F1 8 Tf ${PAGE.margin} 24 Td (Page ${index + 1} of ${pages.length}) Tj ET`;
      const content = [...operators, footer].join('\n');
      return [
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${(pageIds[index] ?? 0) + 1} 0 R >>`,
        `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
      ];
    }),
  ];

  // Everything written is plain ASCII, so a character is a byte and offsets are string lengths.
  let file = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = file.length;
    file += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const tableStart = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  file += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${tableStart}\n%%EOF\n`;
  return Uint8Array.from(file, (character) => character.charCodeAt(0));
}
