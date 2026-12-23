import type {
  HeroBanner,
  HomepageCollection,
  HomepageData,
  HomepageProduct,
  HomepageStore,
  HomepageTrustItem,
} from "./types";

const DEFAULT_API_URL = "http://localhost:5000";

type ApiEnvelope<T> = { data?: unknown };

function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL).replace(/\/$/, "");
}

async function fetchHomepageSection<T>(
  path: string,
  guard: (value: unknown) => value is T
): Promise<T[]> {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      cache: "no-store",
    });

    if (!response.ok) return [];

    const result = (await response.json()) as ApiEnvelope<T[]>;
    if (!Array.isArray(result.data)) return [];

    return result.data.filter(guard);
  } catch {
    // Homepage sections render empty states when an endpoint is unavailable.
    return [];
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isHeroBanner(value: unknown): value is HeroBanner {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.imageUrl) &&
    isString(value.ctaHref)
  );
}

function isCollection(value: unknown): value is HomepageCollection {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.name) &&
    isString(value.imageUrl) &&
    isString(value.href)
  );
}

function isProduct(value: unknown): value is HomepageProduct {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.name) &&
    isNumber(value.price) &&
    isString(value.imageUrl)
  );
}

function isStore(value: unknown): value is HomepageStore {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.name) &&
    isString(value.location)
  );
}

function isTrustItem(value: unknown): value is HomepageTrustItem {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.description)
  );
}

export async function getHomepageData(): Promise<HomepageData> {
  const [
    heroBanners,
    collections,
    popularProducts,
    freshPicks,
    bestDeals,
    stores,
    newArrivals,
    whyPickPack,
  ] = await Promise.all([
    fetchHomepageSection<HeroBanner>("/api/v1/homepage/hero-banners", isHeroBanner),
    fetchHomepageSection<HomepageCollection>("/api/v1/homepage/collections", isCollection),
    fetchHomepageSection<HomepageProduct>("/api/v1/homepage/popular-products", isProduct),
    fetchHomepageSection<HomepageProduct>("/api/v1/homepage/fresh-picks", isProduct),
    fetchHomepageSection<HomepageProduct>("/api/v1/homepage/best-deals", isProduct),
    fetchHomepageSection<HomepageStore>("/api/v1/homepage/stores", isStore),
    fetchHomepageSection<HomepageProduct>("/api/v1/homepage/new-arrivals", isProduct),
    fetchHomepageSection<HomepageTrustItem>("/api/v1/homepage/why-pick-pack", isTrustItem),
  ]);

  return {
    heroBanners,
    collections,
    popularProducts,
    freshPicks,
    bestDeals,
    stores,
    newArrivals,
    whyPickPack,
  };
}
