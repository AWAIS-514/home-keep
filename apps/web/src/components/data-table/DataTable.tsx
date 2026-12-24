import React from 'react';

import { usePalette } from '@homekeep/ui';

export interface TableColumn<TRow> {
  key: string;
  header: string;
  align?: 'start' | 'end';
  /** Set when the column can be sorted; must match a value of the sort state. */
  sortable?: boolean;
  render: (row: TRow) => React.ReactNode;
}

export interface TableSort {
  key: string;
  direction: 'ascending' | 'descending';
}

/** A table on wide screens; each row becomes a labelled card on phones. */
export function DataTable<TRow>({
  caption,
  columns,
  rows,
  getRowKey,
  sort,
  onSortChange,
}: {
  caption: string;
  columns: readonly TableColumn<TRow>[];
  rows: readonly TRow[];
  getRowKey: (row: TRow) => string;
  sort?: TableSort;
  onSortChange?: (sort: TableSort) => void;
}): React.JSX.Element {
  const palette = usePalette();

  const renderHeader = (column: TableColumn<TRow>): React.ReactNode => {
    if (!column.sortable || !onSortChange) return column.header;
    const isActive = sort?.key === column.key;
    const isAscending = isActive && sort?.direction === 'ascending';
    return (
      <button
        type="button"
        onClick={() =>
          onSortChange({ key: column.key, direction: isAscending ? 'descending' : 'ascending' })
        }
        style={{
          padding: 0,
          minHeight: 24,
          border: 0,
          background: 'none',
          color: 'inherit',
          font: 'inherit',
          letterSpacing: 'inherit',
          textTransform: 'inherit',
          cursor: 'pointer',
        }}
      >
        {column.header}
        <span aria-hidden="true">{isActive ? (isAscending ? ' ↑' : ' ↓') : ' ↕'}</span>
      </button>
    );
  };

  return (
    <table
      className="hk-table"
      style={
        {
          color: palette.ink,
          '--hk-border': palette.border,
          '--hk-muted': palette.muted,
          '--hk-hover': palette.sidebar,
        } as React.CSSProperties
      }
    >
      <caption className="hk-hidden">{caption}</caption>
      <thead style={{ color: palette.muted, backgroundColor: palette.surfaceElevated }}>
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              scope="col"
              data-align={column.align}
              aria-sort={sort?.key === column.key ? sort.direction : undefined}
            >
              {renderHeader(column)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={getRowKey(row)}>
            {columns.map((column) => (
              <td key={column.key} data-label={column.header} data-align={column.align}>
                {column.render(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
