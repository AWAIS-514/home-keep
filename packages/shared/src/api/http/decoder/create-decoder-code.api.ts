import type { AxiosInstance } from 'axios';
import { DECODER_ENDPOINTS } from '../../constants';
import type { BackendDecoderCodeDto, BackendDecoderStepDto } from '../types';

export interface CreateDecoderCodeApiInput {
  code: string;
  title: string;
  meaning: string;
  possibleCauses?: string | null;
  steps?: BackendDecoderStepDto[];
  severity?: 'low' | 'medium' | 'high' | 'critical' | null;
  escalationAdvice?: string | null;
  applicability?: 'exact_model' | 'brand_family' | 'category_general';
  sourceName?: string | null;
  sourceUrl?: string | null;
  categoryId?: string | null;
  brandId?: string | null;
  catalogueModelId?: string | null;
}

export async function createDecoderCodeApi(
  client: AxiosInstance,
  payload: CreateDecoderCodeApiInput,
): Promise<BackendDecoderCodeDto> {
  const { data } = await client.post<{ entry: BackendDecoderCodeDto }>(
    DECODER_ENDPOINTS.createCode,
    payload,
  );
  return data.entry;
}
