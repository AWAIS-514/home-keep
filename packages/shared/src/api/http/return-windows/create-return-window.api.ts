import type { AxiosInstance } from 'axios';
import { RETURN_WINDOWS_ENDPOINTS } from '../../constants';
import type { BackendReturnWindowDto } from '../types';

export async function createReturnWindowApi(
  client: AxiosInstance,
  input: Record<string, unknown>,
): Promise<BackendReturnWindowDto> {
  const { data } = await client.post<{ returnWindow: BackendReturnWindowDto }>(
    RETURN_WINDOWS_ENDPOINTS.create,
    input,
  );
  return data.returnWindow;
}
