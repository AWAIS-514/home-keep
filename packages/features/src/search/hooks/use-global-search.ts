import { useMemo, useState } from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import type { UnifiedSearchResult } from '../types/global-search.types';

export function useGlobalSearch() {
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const documents = useHomeKeepDataStore((s) => s.documents);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const [query, setQuery] = useState('');

  const results = useMemo<UnifiedSearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const items: UnifiedSearchResult[] = [];

    appliances.forEach((a) => {
      if (
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.brand.toLowerCase().includes(q) ||
        a.model.toLowerCase().includes(q) ||
        (a.serialNumber?.toLowerCase().includes(q) ?? false)
      ) {
        items.push({
          id: `app-${a.id}`,
          kind: 'appliance',
          title: a.name,
          subtitle: `${a.brand} ${a.model} • ${a.roomLocation}`,
          targetId: a.id,
        });
      }
    });

    purchases.forEach((p) => {
      if (
        !q ||
        p.productName.toLowerCase().includes(q) ||
        p.seller.toLowerCase().includes(q) ||
        (p.orderReference?.toLowerCase().includes(q) ?? false)
      ) {
        items.push({
          id: `pur-${p.id}`,
          kind: 'purchase',
          title: p.productName,
          subtitle: `${p.seller} • ${p.purchaseDate}`,
          targetId: p.id,
        });
      }
    });

    documents.forEach((d) => {
      if (!q || d.title.toLowerCase().includes(q) || d.type.toLowerCase().includes(q)) {
        items.push({
          id: `doc-${d.id}`,
          kind: 'document',
          title: d.title,
          subtitle: `${d.type} • ${d.isPublicManualLink ? 'Public Manual' : 'Private Upload'}`,
          targetId: d.id,
        });
      }
    });

    repairs.forEach((r) => {
      if (
        !q ||
        r.diagnosis.toLowerCase().includes(q) ||
        r.technicianName.toLowerCase().includes(q)
      ) {
        items.push({
          id: `rep-${r.id}`,
          kind: 'repair',
          title: r.diagnosis,
          subtitle: `${r.technicianName} • ${r.status}`,
          targetId: r.applianceId,
        });
      }
    });

    maintenance.forEach((m) => {
      if (!q || m.title.toLowerCase().includes(q) || m.applianceName.toLowerCase().includes(q)) {
        items.push({
          id: `mnt-${m.id}`,
          kind: 'care',
          title: m.title,
          subtitle: `${m.applianceName} • Due ${m.dueDate}`,
          targetId: m.id,
        });
      }
    });

    return items;
  }, [appliances, documents, maintenance, purchases, query, repairs]);

  return { query, setQuery, results };
}
