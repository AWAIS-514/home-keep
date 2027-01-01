import type { AxiosInstance } from 'axios';
import { DECODER_ENDPOINTS } from '../../constants';
import type { BackendDecoderCodeDto, PaginatedResponse } from '../types';

export async function searchDecoderApi(
  client: AxiosInstance,
  params?: {
    code?: string;
    q?: string;
    brandId?: string;
    categoryId?: string;
    catalogueModelId?: string;
    model?: string;
    page?: number;
    limit?: number;
  },
): Promise<PaginatedResponse<BackendDecoderCodeDto>> {
  const { data } = await client.get<PaginatedResponse<BackendDecoderCodeDto>>(
    DECODER_ENDPOINTS.search,
    { params },
  );
  return data;
}
