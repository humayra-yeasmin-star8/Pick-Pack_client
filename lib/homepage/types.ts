export type HeroBanner = {
  id: string;
  badge: string;
  title: string;
  description: string;
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
  theme: "green" | "orange" | "cream";
  isActive: boolean;
};

export type HomepageCollection = {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  itemCount: number;
  href: string;
};

export type HomepageProduct = {
  id: string;
  name: string;
  description: string;
  categoryName: string;
  storeId: string;
  storeName: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  unit: string;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  stockQuantity: number;
  inStock: boolean;
  tag?: string;
};

export type HomepageStore = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string;
  coverImageUrl: string;
  location: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  tags: string[];
  isFeatured: boolean;
};

export type HomepageTrustItem = {
  id: string;
  icon: "fresh" | "delivery" | "secure" | "local" | "support";
  title: string;
  description: string;
};

export type HomepageData = {
  heroBanners: HeroBanner[];
  collections: HomepageCollection[];
  popularProducts: HomepageProduct[];
  freshPicks: HomepageProduct[];
  bestDeals: HomepageProduct[];
  stores: HomepageStore[];
  newArrivals: HomepageProduct[];
  whyPickPack: HomepageTrustItem[];
};
