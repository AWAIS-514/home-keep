import {
  createBrandApi,
  createCategoryApi,
  createDecoderCodeApi,
  createModelApi,
  listBrandsApi,
  listCategoriesApi,
  mapBackendDecoderCode,
  submitDecoderFeedbackApi,
} from '../../api/http';
import type { CreateDecoderCodeApiInput } from '../../api/http';
import { catalogueKeys, decoderKeys } from '../../query';
import { useHomeKeepDataStore } from '../../state';
import { ServiceError } from '../service-error';
import type { HomeKeepServices } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

function toBackendApplicability(
  applicability: 'exact_model' | 'model_family' | 'brand_agnostic',
): CreateDecoderCodeApiInput['applicability'] {
  if (applicability === 'exact_model') return 'exact_model';
  if (applicability === 'model_family') return 'brand_family';
  return 'category_general';
}

export function createHttpDecoderServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['decoder'] {
  return {
    submitFeedback: async (input) => {
      await submitDecoderFeedbackApi(client, {
        decoderErrorCodeId: input.errorCodeId,
        helpful: input.helpful,
        reason: input.reason,
        comment: input.note || null,
      });
      useHomeKeepDataStore
        .getState()
        .submitDecoderFeedback(input.errorCodeId, input.helpful, input.note, input.reason);
    },

    requestCode: async (input) => {
      useHomeKeepDataStore.getState().requestErrorCode(input);
    },

    publish: async (input) => {
      const [categories, brands] = await Promise.all([
        listCategoriesApi(client),
        listBrandsApi(client),
      ]);
      const matchedCategory = categories.find(
        (c) => c.name.toLowerCase() === input.category.trim().toLowerCase(),
      );
      const matchedBrand = brands.find(
        (b) => b.name.toLowerCase() === input.brand.trim().toLowerCase(),
      );

      const dto = await createDecoderCodeApi(client, {
        code: input.code,
        title: input.title,
        meaning: input.explanation,
        possibleCauses: input.possibleCauses.join('\n'),
        steps: input.safeChecks.map((step) => ({
          instruction: step.instruction,
          safetyNote: step.safetyNote || null,
          requiresProfessional: step.requiresQualifiedTechnician,
        })),
        severity: input.severity,
        escalationAdvice: input.escalationGuidance,
        applicability: toBackendApplicability(input.applicability),
        sourceName: input.sourceReference,
        sourceUrl: input.manualUrl || null,
        categoryId: matchedCategory?.id ?? null,
        brandId: matchedBrand?.id ?? null,
      });

      const mapped = mapBackendDecoderCode(dto);
      const current = useHomeKeepDataStore.getState().errorCodes;
      useHomeKeepDataStore.setState({
        errorCodes: [mapped, ...current],
      });
      await queryClient.invalidateQueries({ queryKey: decoderKeys.all });
    },

    addCategory: async (name) => {
      const created = await createCategoryApi(client, name);
      const current = useHomeKeepDataStore.getState().categories;
      if (!current.includes(created.name)) {
        useHomeKeepDataStore.setState({ categories: [...current, created.name] });
      }
      await queryClient.invalidateQueries({ queryKey: catalogueKeys.categories() });
    },

    addBrand: async (name) => {
      const created = await createBrandApi(client, name);
      const current = useHomeKeepDataStore.getState().brands;
      if (!current.includes(created.name)) {
        useHomeKeepDataStore.setState({ brands: [...current, created.name] });
      }
      await queryClient.invalidateQueries({ queryKey: catalogueKeys.brands() });
    },

    addModel: async (modelNumber) => {
      const brands = await listBrandsApi(client);
      const primaryBrand = brands[0];
      if (!primaryBrand) {
        throw new ServiceError('invalid_input', 'Add a brand before adding a model.');
      }
      const created = await createModelApi(client, {
        brandId: primaryBrand.id,
        name: modelNumber,
        modelNumber,
      });
      const label = created.modelNumber ?? created.name;
      const current = useHomeKeepDataStore.getState().models;
      if (!current.includes(label)) {
        useHomeKeepDataStore.setState({ models: [...current, label] });
      }
      await queryClient.invalidateQueries({ queryKey: catalogueKeys.models() });
    },
  };
}
