import type { AxiosInstance } from 'axios';
import { DECODER_ENDPOINTS } from '../../constants';

export async function submitDecoderFeedbackApi(
  client: AxiosInstance,
  payload: {
    decoderErrorCodeId: string;
    helpful: boolean;
    reason?: 'incorrect' | 'outdated' | 'unhelpful' | 'other';
    comment?: string | null;
  },
): Promise<void> {
  await client.post(DECODER_ENDPOINTS.feedback, payload);
}
