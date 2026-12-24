import {
  type Appliance,
  type DocumentItem,
  formatShortDate,
  getRepairTitle,
  isOpenTask,
  lookupErrorCodes,
  type Purchase,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import { buildDecoderPath } from '../../routes.config';
import { matchesAppliance } from '../appliances/useAppliancesView';
import { matchesPurchase } from '../purchases/usePurchasesView';
import { ISSUES_PATH } from '../repairs';

export interface SearchHit {
  id: string;
  title: string;
  detail: string;
  path: string;
}

const getDocumentPath = (doc: DocumentItem): string =>
  doc.purchaseId
    ? `/purchases/${doc.purchaseId}`
    : doc.applianceId
      ? `/appliances/${doc.applianceId}`
      : '/documents';

const toApplianceHit = (a: Appliance): SearchHit => ({
  id: a.id,
  title: a.name,
  detail: `${a.brand} • ${a.model} • ${a.roomLocation}`,
  path: `/appliances/${a.id}`,
});

const toPurchaseHit = (p: Purchase): SearchHit => ({
  id: p.id,
  title: p.productName,
  detail: `${p.seller} • ${formatShortDate(p.purchaseDate)}${p.archived ? ' • Archived' : ''}`,
  path: `/purchases/${p.id}`,
});

export function useSearchView(query: string): { title: string; hits: SearchHit[] }[] {
  const data = useHomeKeepDataStore();
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const includes = (...values: (string | undefined)[]) =>
    values.join(' ').toLowerCase().includes(needle);
  const nameOf = (applianceId?: string) =>
    data.appliances.find((a) => a.id === applianceId)?.name ?? 'Not linked';

  return [
    {
      title: 'Appliances',
      hits: data.appliances.filter((a) => matchesAppliance(a, query)).map(toApplianceHit),
    },
    {
      title: 'Purchases',
      hits: data.purchases.filter((p) => matchesPurchase(p, query)).map(toPurchaseHit),
    },
    {
      title: 'Documents',
      hits: data.documents
        .filter((d) => includes(d.title, d.fileName))
        .map((d) => ({
          id: d.id,
          title: d.title,
          detail: `Added ${formatShortDate(d.uploadedAt)}`,
          path: getDocumentPath(d),
        })),
    },
    {
      title: 'Repairs and issues',
      hits: [
        ...data.repairs
          .filter((r) => includes(r.problem, r.diagnosis, r.technicianName))
          .map((r) => ({
            id: r.id,
            title: getRepairTitle(r),
            detail: [r.technicianName, nameOf(r.applianceId)].filter(Boolean).join(' • '),
            path: `/repairs/${r.id}`,
          })),
        ...data.issues
          .filter((i) => includes(i.symptoms, i.errorCode))
          .map((i) => ({
            id: i.id,
            title: i.symptoms,
            detail: nameOf(i.applianceId),
            path: ISSUES_PATH,
          })),
      ],
    },
    {
      title: 'Maintenance',
      hits: data.maintenance
        .filter((m) => includes(m.title))
        .map((m) => ({
          id: m.id,
          title: m.title,
          detail: `${m.applianceName} • Due ${formatShortDate(m.dueDate)}`,
          path: isOpenTask(m) ? '/care' : '/care?view=history',
        })),
    },
    {
      title: 'Error codes',
      hits: lookupErrorCodes(data.errorCodes, { search: query }).results.map((e) => ({
        id: e.id,
        title: `${e.brand} ${e.code}`,
        detail: e.title,
        path: buildDecoderPath(e.brand, e.code),
      })),
    },
  ].filter((group) => group.hits.length > 0);
}
