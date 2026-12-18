export type ProductDomain =
  | 'marketplaces'
  | 'operations'
  | 'production'
  | 'analytics'
  | 'custom';

export interface ProductDomainMeta {
  id: ProductDomain;
  label: string;
}

export type ProductShowcaseType = 'kselipro' | 'pvz-checkin' | 'carpetlab' | 'skladin' | 'none';

export type ProductBlueprintVariant =
  | 'kselipro-system'
  | 'pvz-checkin-web'
  | 'carpetlab'
  | 'skladin'
  | 'analytics'
  | 'operations'
  | 'calculation'
  | 'individual-solutions';

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  format?: string;
  domain: ProductDomain;
  isFeatured?: boolean;
  shortDescription: string;
  detailText: string;
  impact?: string;
  slug: string;
  externalUrl?: string;
  actionText: string;
  isCustom?: boolean;
  focus?: string;
  audience?: string;
  outcome?: string;
  confirmedFeatures?: string[];
  showcaseType?: ProductShowcaseType;
  blueprintVariant?: ProductBlueprintVariant;
  imageUrl?: string;
}

export interface PrincipleItemData {
  number: string;
  title: string;
  description: string;
}

export type PageId =
  | 'home'
  | 'products'
  | 'about'
  | 'individual-solutions'
  | 'contacts'
  | 'product-detail';
