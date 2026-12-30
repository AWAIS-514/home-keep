export interface ApiHealthResponse {
  ok: boolean;
  service: string;
  database: string;
  redis?: string;
}
