export type MarqueeSource = "catalog" | "editorial" | "manual";

export type MarqueeItem = {
  id: string;
  title: string;
  subtitle?: string;
  href?: string;
  imageUrl?: string | null;
  category?: string | null;
  priceCents?: number;
  soldOut?: boolean;
};

export type MarqueeFeed = {
  id: string;
  source: MarqueeSource;
  title: string;
  pauseOnHover: boolean;
  reverse: boolean;
  duration: string;
  paused?: boolean;
  items: MarqueeItem[];
};

export type CatalogProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  category: string | null;
  soldOut: boolean;
};

type CatalogMarqueeOptions = {
  id?: string;
  title?: string;
  reverse?: boolean;
  duration?: string;
  limit?: number;
  category?: string | null;
  excludeSoldOut?: boolean;
  paused?: boolean;
};

export function catalogToMarqueeItems(
  products: CatalogProduct[],
  options: Pick<CatalogMarqueeOptions, "limit" | "category" | "excludeSoldOut"> = {}
): MarqueeItem[] {
  const { limit, category, excludeSoldOut = true } = options;

  return products
    .filter((product) => !category || product.category === category)
    .filter((product) => !excludeSoldOut || !product.soldOut)
    .slice(0, limit)
    .map((product) => ({
      id: product.id,
      title: product.name,
      subtitle: product.category ?? undefined,
      href: `/#shop-${product.id}`,
      imageUrl: product.imageUrl,
      category: product.category,
      priceCents: product.price,
      soldOut: product.soldOut,
    }));
}

export function createCatalogMarquee(
  products: CatalogProduct[],
  options: CatalogMarqueeOptions = {}
): MarqueeFeed {
  return {
    id: options.id ?? "home-lookbook",
    source: "catalog",
    title: options.title ?? "LOOKBOOK",
    pauseOnHover: true,
    reverse: options.reverse ?? false,
    duration: options.duration ?? "42s",
    paused: options.paused,
    items: catalogToMarqueeItems(products, options),
  };
}

export function formatMarqueePrice(priceCents: number) {
  return `¥${(priceCents / 100).toFixed(2)}`;
}
