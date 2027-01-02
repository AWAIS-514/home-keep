import type { AxiosInstance } from 'axios';
import { DECODER_ENDPOINTS } from '../../constants';
import type { BackendDecoderCodeDto } from '../types';

export async function getDecoderCodeApi(
  client: AxiosInstance,
  idOrSlug: string,
): Promise<BackendDecoderCodeDto> {
  const { data } = await client.get<{ entry: BackendDecoderCodeDto }>(
    DECODER_ENDPOINTS.detail(idOrSlug),
  );
  return data.entry;
}
