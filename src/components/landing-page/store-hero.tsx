import type { StoreProduct } from "@/components/storefront/types";
import { HeroSlider, type Slide } from "./HeroSlider";

export function StoreHero({ products }: { products: StoreProduct[] }) {
  const productSlides: Slide[] = products
    .filter((p) => p.imageUrl)
    .slice(0, 3)
    .map((product) => ({
      kicker: "A good find, just for you",
      title: product.name,
      tagline: "Quality picks and everyday value, delivered islandwide.",
      href: `/product/${product.slug}`,
      image: product.imageUrl || undefined,
    }));

  const slides: Slide[] = productSlides.length
    ? productSlides
    : [{
        kicker: "Welcome to Nationwide",
        title: "Find something you'll love.",
        tagline: "Thoughtful finds for home, work and everything in between.",
        href: "/#categories",
      }];

  return <HeroSlider slides={slides} />;
}