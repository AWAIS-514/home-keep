

export interface RepairsNavigate {
  query: URLSearchParams;
  navigate: (to: string, options?: { replace?: boolean; keepFocus?: boolean }) => void;
}
