import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendPendingInviteDto } from '../types';

export async function listMyInvitesApi(
  client: AxiosInstance,
): Promise<BackendPendingInviteDto[]> {
  const { data } = await client.get<{ items: BackendPendingInviteDto[] }>(
    HOUSEHOLDS_ENDPOINTS.invitesMine,
  );
  return data.items;
}
