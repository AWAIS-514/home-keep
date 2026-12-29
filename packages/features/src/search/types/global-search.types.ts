export type SearchResultKind = 'appliance' | 'purchase' | 'document' | 'repair' | 'care';

export interface UnifiedSearchResult {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  targetId: string;
}
