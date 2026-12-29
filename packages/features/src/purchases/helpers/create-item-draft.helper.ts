import type { ItemDraft } from '../types/purchase-form.types';

let nextDraft = 1;

export function createItemDraft(link: string = ''): ItemDraft {
  return {
    id: `line-${nextDraft++}`,
    name: '',
    brand: '',
    model: '',
    quantity: '1',
    unitPrice: '',
    link,
    category: '',
    room: '',
  };
}
