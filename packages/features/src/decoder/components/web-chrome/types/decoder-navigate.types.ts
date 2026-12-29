

export interface DecoderNavigate {
  path: string;
  query: URLSearchParams;
  navigate: (to: string, options?: { replace?: boolean; keepFocus?: boolean }) => void;
}
