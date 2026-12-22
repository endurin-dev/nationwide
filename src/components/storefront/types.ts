export type StoreCategory = { id: string; name: string; slug: string; imageUrl?: string | null };

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  basePrice: unknown;
  salePrice: unknown;
  stockQuantity: number;
  isFeatured: boolean;
  isDeal: boolean;
  isNewArrival: boolean;
  category: { name: string };
};
