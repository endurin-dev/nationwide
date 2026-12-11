import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "../product-form";

export const dynamic = "force-dynamic";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const [product, attributes] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { priority: "asc" } } } }),
    prisma.attribute.findMany({ where: { isVisible: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  if (!product) notFound();
  const categories = await prisma.category.findMany({
    where: { OR: [{ isActive: true }, { id: product.categoryId }] },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <div className="topbar">
        <div>
          <Link className="admin-back-link" href="/admin/products">← Products</Link>
          <h1 className="admin-page-title">Edit product</h1>
          <p className="muted">Update the listing, pricing, stock and image gallery for {product.name}.</p>
        </div>
        <span className="pill">{product.sku}</span>
      </div>
      <ProductForm product={product} categories={categories} attributes={attributes} />
    </>
  );
}
