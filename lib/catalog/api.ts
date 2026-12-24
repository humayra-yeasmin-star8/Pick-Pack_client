import type { CatalogCollection, CatalogProduct } from "./types";

const DEFAULT_API_URL = "http://localhost:5000";

function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL).replace(/\/$/, "");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "toString" in value) {
    const text = String(value);
    return text && text !== "[object Object]" ? text : fallback;
  }
  return fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const PRODUCT_IMAGE_POOL = [
  "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
];

function pickImage(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return PRODUCT_IMAGE_POOL[hash % PRODUCT_IMAGE_POOL.length] ?? PRODUCT_IMAGE_POOL[0]!;
}

function resolveImage(value: unknown, seed: string): string {
  const raw = asString(value);
  if (raw && /^https?:\/\//i.test(raw)) {
    try {
      const host = new URL(raw).hostname.toLowerCase();
      if (host === "example.com" || host === "www.example.com" || host.endsWith(".example.com")) {
        return pickImage(seed || raw);
      }
    } catch {
      return pickImage(seed || raw);
    }
    return raw;
  }
  if (raw.startsWith("/images/") || !raw) return pickImage(seed || raw || "pick-pack");
  if (raw.startsWith("/")) return raw;
  return pickImage(seed || raw);
}

export function normalizeCatalogProduct(item: unknown, index = 0): CatalogProduct | null {
  if (!isRecord(item)) return null;
  const name = asString(item.name);
  if (!name) return null;

  const id = asString(item._id) || asString(item.id) || asString(item.slug);
  if (!id) return null;

  const price = asNumber(item.price, 0);
  const originalPriceRaw = item.originalPrice;
  const discountedPrice = typeof item.discountedPrice === "number" && Number.isFinite(item.discountedPrice)
    ? item.discountedPrice
    : undefined;
  const originalPrice =
    typeof originalPriceRaw === "number" && originalPriceRaw > price
      ? originalPriceRaw
      : discountedPrice !== undefined && discountedPrice < price
        ? price
        : undefined;
  const effectivePrice = discountedPrice !== undefined && discountedPrice > 0 && discountedPrice < price ? discountedPrice : price;
  const discountPercentRaw = item.discountPercent ?? item.discountPercentage;
  const discountPercent =
    typeof discountPercentRaw === "number" && discountPercentRaw > 0
      ? Math.round(discountPercentRaw)
      : originalPrice && originalPrice > effectivePrice
        ? Math.round(((originalPrice - effectivePrice) / originalPrice) * 100)
        : undefined;

  const stockQuantity = item.stockQuantity;
  const inStock =
    typeof stockQuantity === "number"
      ? stockQuantity > 0 && asBoolean(item.isActive, true)
      : asBoolean(item.inStock, asBoolean(item.isActive, true));

  return {
    id,
    name,
    description: asString(item.description, "Fresh quality product from Pick&Pack."),
    categoryName: asString(item.categoryName) || asString(item.category) || "Grocery",
    categoryId: asString(item.categoryId) || undefined,
    storeId: asString(item.storeId, "store"),
    storeName: asString(item.storeName, "Pick&Pack Partner Store"),
    price: effectivePrice,
    originalPrice,
    discountPercent,
    unit: asString(item.unit, "1 unit"),
    imageUrl: resolveImage(item.image ?? item.imageUrl, asString(item.slug) || name || String(index)),
    rating:
      typeof item.rating === "number" && Number.isFinite(item.rating)
        ? Math.max(0, Math.min(5, item.rating))
        : 4.7,
    reviewCount:
      typeof item.reviewCount === "number" && Number.isFinite(item.reviewCount)
        ? Math.max(0, Math.round(item.reviewCount))
        : 24,
    inStock,
    tag: asString(item.tag) || asString(item.badge) || (discountPercent ? `${discountPercent}% off` : undefined),
  };
}

function normalizeCollection(item: unknown, index: number): CatalogCollection | null {
  if (!isRecord(item)) return null;
  const name = asString(item.name);
  if (!name) return null;
  const slug = asString(item.slug) || slugify(name);
  return {
    id: asString(item.id) || asString(item._id) || `col-${index + 1}`,
    slug,
    name,
    description: asString(item.description, "Fresh picks"),
    imageUrl: resolveImage(item.image ?? item.imageUrl, slug || name),
    itemCount: asNumber(item.productCount ?? item.itemCount, 0),
    href: asString(item.href) || `/shop?category=${encodeURIComponent(slug)}`,
  };
}

async function fetchJson(path: string, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    cache: "no-store",
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  return (await response.json()) as unknown;
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (isRecord(payload) && Array.isArray(payload.data)) return payload.data;
  return [];
}

export async function fetchCollections(): Promise<CatalogCollection[]> {
  try {
    const payload = await fetchJson("/api/v1/homepage/collections");
    return extractArray(payload)
      .map(normalizeCollection)
      .filter((c): c is CatalogCollection => Boolean(c));
  } catch {
    return [];
  }
}

async function fetchHomepageProducts(path: string): Promise<CatalogProduct[]> {
  try {
    const payload = await fetchJson(path);
    return extractArray(payload)
      .map((item, index) => normalizeCatalogProduct(item, index))
      .filter((p): p is CatalogProduct => Boolean(p));
  } catch {
    return [];
  }
}

export async function fetchProductsFromHomepage(): Promise<CatalogProduct[]> {
  const [popular, fresh, deals, arrivals] = await Promise.all([
    fetchHomepageProducts("/api/v1/homepage/popular-products"),
    fetchHomepageProducts("/api/v1/homepage/fresh-picks"),
    fetchHomepageProducts("/api/v1/homepage/best-deals"),
    fetchHomepageProducts("/api/v1/homepage/new-arrivals"),
  ]);

  const merged = new Map<string, CatalogProduct>();
  for (const product of [...popular, ...fresh, ...deals, ...arrivals]) {
    if (!merged.has(product.id)) merged.set(product.id, product);
  }
  return Array.from(merged.values());
}

export async function fetchProducts(): Promise<CatalogProduct[]> {
  // Primary source: the existing /api/v1/products API (task requirement).
  try {
    const payload = await fetchJson("/api/v1/products");
    const products = extractArray(payload)
      .map((item, index) => normalizeCatalogProduct(item, index))
      .filter((p): p is CatalogProduct => Boolean(p));

    if (products.length > 0) {
      // Enrich with homepage product data (real API) for display fields like
      // categoryName/storeName/rating that the raw products endpoint does not provide.
      const homepageProducts = await fetchProductsFromHomepage();
      const byId = new Map(homepageProducts.map((p) => [p.id, p]));
      return products.map((product) => {
        const enriched = byId.get(product.id);
        if (!enriched) return product;
        return {
          ...product,
          description: product.description || enriched.description,
          categoryName:
            product.categoryName !== "Grocery" ? product.categoryName : enriched.categoryName,
          storeName:
            product.storeName !== "Pick&Pack Partner Store" ? product.storeName : enriched.storeName,
          imageUrl: product.imageUrl || enriched.imageUrl,
          rating: enriched.rating,
          reviewCount: enriched.reviewCount,
          tag: product.tag ?? enriched.tag,
          originalPrice: product.originalPrice ?? enriched.originalPrice,
          discountPercent: product.discountPercent ?? enriched.discountPercent,
        };
      });
    }
  } catch {
    // Fall back to public homepage product feeds (real API data) when the
    // products endpoint is unavailable (e.g. unauthenticated public access).
  }

  return fetchProductsFromHomepage();
}
