import { CategoryTile } from "@/components/storefront/category-tile";
import type { StoreCategory } from "@/components/storefront/types";
import s from "./CategorySection.module.css";

export function CategorySection({ categories }: { categories: StoreCategory[] }) {
  if (!categories.length) {
    return <section className={s.section} id="categories"><p className={s.empty}>Categories will appear here as soon as they are added to the store.</p></section>;
  }

  return (
    <section className={s.section} id="categories">
      <div className={s.heading}>
        <div><span>Find your favourites</span><h2>Shop by category</h2></div>
        <p>{categories.length} collections to explore</p>
      </div>

      <div className={s.grid}>
        {categories.map(category => <CategoryTile key={category.id} category={category} />)}
      </div>
    </section>
  );
}