export interface SearchHit {
  id: string;
  title: string;
  detail: string;
  path: string;
}

export interface SearchGroup {
  title: string;
  hits: SearchHit[];
}
