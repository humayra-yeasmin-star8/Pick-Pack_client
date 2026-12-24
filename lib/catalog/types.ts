export type CatalogProduct = {
  id: string;
  name: string;
  description: string;
  categoryName: string;
  categoryId?: string;
  storeId: string;
  storeName: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  unit: string;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  tag?: string;
};

export type CatalogCollection = {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  itemCount: number;
  href: string;
};
