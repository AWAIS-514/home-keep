import type { AxiosInstance } from 'axios';
import { RETURN_WINDOWS_ENDPOINTS } from '../../constants';
import type { BackendReturnWindowDto } from '../types';

export async function updateReturnWindowApi(
  client: AxiosInstance,
  id: string,
  patch: Record<string, unknown>,
): Promise<BackendReturnWindowDto> {
  const { data } = await client.patch<{ returnWindow: BackendReturnWindowDto }>(
    RETURN_WINDOWS_ENDPOINTS.update(id),
    patch,
  );
  return data.returnWindow;
}
