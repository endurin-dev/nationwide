import Link from "next/link";
import { ArrowUpRight, Cpu, Footprints, HardDrive, Headphones, House, Laptop, Package, Plug, Shirt, ShoppingBag, Smartphone, Wifi } from "lucide-react";
import type { StoreCategory } from "@/components/storefront/types";
import s from "@/components/landing-page/CategorySection.module.css";

const categoryLooks = [
  { match: /women|ladies/i, Icon: Shirt, image: "women" },
  { match: /\bmen|unisex/i, Icon: Shirt, image: "men" },
  { match: /fashion|clothing/i, Icon: Shirt, image: "women" },
  { match: /activewear|sport/i, Icon: Footprints, image: "activewear" },
  { match: /footwear|shoe/i, Icon: Footprints, image: "footwear" },
  { match: /bag/i, Icon: ShoppingBag, image: "bags" },
  { match: /audio|headphone/i, Icon: Headphones, image: "electronics" },
  { match: /mobile|tablet|phone/i, Icon: Smartphone },
  { match: /computer|office|laptop/i, Icon: Laptop },
  { match: /network|smart/i, Icon: Wifi },
  { match: /display|storage/i, Icon: HardDrive },
  { match: /power/i, Icon: Plug },
  { match: /home|living/i, Icon: House, image: "home" },
  { match: /electronic/i, Icon: Cpu, image: "electronics" },
];

function lookFor(name: string) {
  return categoryLooks.find(category => category.match.test(name));
}

export function CategoryTile({ category }: { category: StoreCategory }) {
  const look = lookFor(category.name);
  const Icon = look?.Icon ?? Package;
  const image = category.imageUrl ?? (look?.image ? `/branding/categories/${look.image}.png` : null);

  return (
    <Link href={`/category/${category.slug}`} className={s.card}>
      <span className={s.picture}>{image ? <img src={image} alt="" loading="lazy" /> : <Icon size={42} strokeWidth={1.5} />}</span>
      <span className={s.cardLabel}>{category.name}</span>
      <ArrowUpRight className={s.cardArrow} size={17} aria-hidden />
    </Link>
  );
}