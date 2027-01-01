export interface BackendCatalogueCategoryDto {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  sortOrder?: number;
}

export interface BackendCatalogueBrandDto {
  id: string;
  name: string;
  slug: string;
  websiteUrl?: string | null;
  supportUrl?: string | null;
}

export interface BackendCatalogueModelDto {
  id: string;
  brandId: string;
  categoryId?: string | null;
  name: string;
  modelNumber?: string | null;
  region?: string | null;
  manualUrl?: string | null;
}

export interface BackendDecoderStepDto {
  id?: string;
  sequence?: number;
  instruction: string;
  safetyNote?: string | null;
  requiresProfessional?: boolean;
}

export interface BackendDecoderCodeDto {
  id: string;
  slug?: string;
  code: string;
  title: string;
  meaning: string;
  possibleCauses?: string | null;
  preliminaryChecks?: string | null;
  steps?: BackendDecoderStepDto[] | null;
  severity?: 'low' | 'medium' | 'high' | 'critical' | null;
  escalationAdvice?: string | null;
  applicability?: 'exact_model' | 'brand_family' | 'category_general' | null;
  sourceName?: string | null;
  sourceUrl?: string | null;
  reviewedAt?: string | null;
  updatedAt?: string;
  createdAt?: string;
  category?: { id: string; name: string; slug?: string } | null;
  brand?: { id: string; name: string; slug?: string } | null;
  catalogueModel?: { id: string; name: string; modelNumber?: string | null } | null;
}
