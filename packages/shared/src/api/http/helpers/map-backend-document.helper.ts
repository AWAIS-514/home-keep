import type { DocumentItem } from '../../schemas';
import type { BackendDocumentDto } from '../types';
import { toIsoDateOnly } from './to-iso-date.helper';

export function mapBackendDocument(dto: BackendDocumentDto): DocumentItem {
  const mappedType = dto.documentType === 'other' ? 'receipt' : dto.documentType;

  return {
    id: dto.id,
    title: dto.title,
    type: mappedType,
    isPublicManualLink: dto.isPublicLink,
    url: dto.externalUrl ?? `/api/v1/documents/${dto.id}/download`,
    applianceId: dto.applianceId ?? undefined,
    purchaseId: dto.purchaseId ?? undefined,
    fileId: dto.isPublicLink ? undefined : dto.id,
    fileName: dto.fileName,
    mimeType: dto.mimeType,
    sizeBytes: dto.sizeBytes,
    uploadedAt: toIsoDateOnly(dto.uploadedAt) ?? dto.uploadedAt,
  };
}
