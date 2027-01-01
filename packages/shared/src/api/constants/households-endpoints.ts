export const HOUSEHOLDS_ENDPOINTS = {
  list: '/api/v1/households',
  create: '/api/v1/households',
  detail: (id: string) => `/api/v1/households/${id}`,
  update: (id: string) => `/api/v1/households/${id}`,
  remove: (id: string) => `/api/v1/households/${id}`,
  transferOwnership: (id: string) => `/api/v1/households/${id}/transfer-ownership`,
  invitesMine: '/api/v1/households/invites/mine',
  acceptInvite: '/api/v1/households/invites/accept',
  acceptInviteById: (id: string) => `/api/v1/households/invites/${id}/accept`,
  declineInviteById: (id: string) => `/api/v1/households/invites/${id}/decline`,
  createInvite: (id: string) => `/api/v1/households/${id}/invites`,
  updateMember: (id: string, memberId: string) =>
    `/api/v1/households/${id}/members/${memberId}`,
  removeMember: (id: string, memberId: string) =>
    `/api/v1/households/${id}/members/${memberId}`,
  listShares: (id: string) => `/api/v1/households/${id}/shares`,
  createShare: (id: string) => `/api/v1/households/${id}/shares`,
  updateShare: (id: string, shareId: string) =>
    `/api/v1/households/${id}/shares/${shareId}`,
  removeShare: (id: string, shareId: string) =>
    `/api/v1/households/${id}/shares/${shareId}`,
} as const;
