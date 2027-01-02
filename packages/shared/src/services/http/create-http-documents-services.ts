import {
  createManualLinkApi,
  deleteDocumentApi,
  downloadDocumentApi,
  mapBackendDocument,
  uploadDocumentApi,
} from '../../api/http';
import { documentsKeys } from '../../query';
import { useHomeKeepDataStore } from '../../state';
import type { HomeKeepServices } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

export function createHttpDocumentsServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['documents'] {
  const invalidateDocuments = async () => {
    await queryClient.invalidateQueries({ queryKey: documentsKeys.all });
  };

  return {
    upload: async (input, file) => {
      const lower = file.name.toLowerCase();
      const mimeType = lower.endsWith('.pdf')
        ? 'application/pdf'
        : lower.endsWith('.png')
          ? 'image/png'
          : 'image/jpeg';

      const dto = await uploadDocumentApi(client, {
        title: input.title,
        documentType: input.type,
        applianceId: input.applianceId,
        purchaseId: input.purchaseId,
        repairLogId: input.repairId,
        fileName: file.name,
        content: file.content,
        mimeType,
      });

      const mapped = {
        ...mapBackendDocument(dto),
        ...(input.repairId ? { repairId: input.repairId } : {}),
        ...(input.isPrivate !== undefined ? { isPrivate: input.isPrivate } : {}),
      };

      const current = useHomeKeepDataStore.getState().documents;
      useHomeKeepDataStore.getState().updateWorkspace({
        documents: [mapped, ...current],
      });
      await invalidateDocuments();
      return mapped;
    },

    addManualLink: async (input) => {
      const dto = await createManualLinkApi(client, {
        applianceId: input.applianceId,
        title: input.title,
        externalUrl: input.url,
      });

      const mapped = {
        ...mapBackendDocument(dto),
        ...(input.isPrivate !== undefined ? { isPrivate: input.isPrivate } : {}),
      };

      const current = useHomeKeepDataStore.getState().documents;
      useHomeKeepDataStore.getState().updateWorkspace({
        documents: [mapped, ...current],
      });
      await invalidateDocuments();
    },

    open: async (id) => {
      return downloadDocumentApi(client, id);
    },

    remove: async (id) => {
      await deleteDocumentApi(client, id);
      const current = useHomeKeepDataStore.getState().documents;
      useHomeKeepDataStore.getState().updateWorkspace({
        documents: current.filter((doc) => doc.id !== id),
      });
      await invalidateDocuments();
    },
  };
}
