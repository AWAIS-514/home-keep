

export interface SearchNavigate {
  query: URLSearchParams;
  navigate: (to: string, options?: { replace?: boolean; keepFocus?: boolean }) => void;
}
