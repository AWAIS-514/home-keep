export const DECODER_ENDPOINTS = {
  search: '/api/v1/decoder/search',
  sitemap: '/api/v1/decoder/sitemap',
  detail: (idOrSlug: string) => `/api/v1/decoder/codes/${idOrSlug}`,
  feedback: '/api/v1/decoder/feedback',
  createCode: '/api/v1/decoder/codes',
  updateCode: (id: string) => `/api/v1/decoder/codes/${id}`,
} as const;
