"use server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createAdminSession, destroyAdminSession, isAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { storeUploadedImage } from "@/lib/image-storage";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { provinces } from "@/lib/checkout-config";

async function guard() { if (!(await isAdmin())) redirect("/admin/login"); }
async function removeStoredImage(url: string | null, collection: "products" | "categories" | "banners") {
  const filename = url?.match(new RegExp(`^/uploads/${collection}/([a-f0-9-]{36}\\.webp)$`, "i"))?.[1];
  if (!filename) return;
  try {
    await unlink(path.join(process.cwd(), "public", "uploads", collection, filename));
  } catch (error) {
    if (!(error && typeof error === "object" && "code" in error && error.code === "ENOENT")) throw error;
  }
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) redirect("/admin/login?error=1");
  await createAdminSession(); redirect("/admin");
}
export async function logoutAction() { await destroyAdminSession(); redirect("/admin/login"); }

export async function saveCategory(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Category name is required");
  const existing = id ? await prisma.category.findUnique({ where: { id } }) : null;
  if (id && !existing) throw new Error("Category not found.");
  const imageEntry = formData.get("image");
  const imageFile = imageEntry instanceof File && imageEntry.size > 0 ? imageEntry : undefined;
  const parentId = String(formData.get("parentId") || "") || null;
  if (parentId) {
    let ancestor = await prisma.category.findUnique({ where: { id: parentId }, select: { id: true, parentId: true } });
    if (!ancestor) throw new Error("Selected parent category was not found.");
    while (ancestor) {
      if (ancestor.id === id) throw new Error("A category cannot be nested under itself or one of its descendants.");
      ancestor = ancestor.parentId
        ? await prisma.category.findUnique({ where: { id: ancestor.parentId }, select: { id: true, parentId: true } })
        : null;
    }
  }
  const data = { name, slug: slugify(String(formData.get("slug") || name)), description: String(formData.get("description") || ""), parentId, seoTitle: String(formData.get("seoTitle") || "") || null, seoDescription: String(formData.get("seoDescription") || "") || null, isActive: formData.get("isActive") === "on" };
  let savedImage: Awaited<ReturnType<typeof storeUploadedImage>> | undefined;
  try {
    if (imageFile) savedImage = await storeUploadedImage(imageFile, "categories");
    const categoryData = { ...data, imageUrl: savedImage?.url || existing?.imageUrl || null };
    if (id) await prisma.category.update({ where: { id }, data: categoryData });
    else await prisma.category.create({ data: categoryData });
  } catch (error) {
    if (savedImage) await unlink(savedImage.path);
    throw error;
  }
  if (savedImage && existing?.imageUrl) await removeStoredImage(existing.imageUrl, "categories");
  if (existing) revalidatePath(`/category/${existing.slug}`);
  revalidatePath(`/category/${data.slug}`);
  revalidatePath("/"); revalidatePath("/admin/categories"); redirect("/admin/categories");
}
export async function deleteCategory(formData: FormData) {
  await guard(); const id = String(formData.get("id"));
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new Error("Category not found.");
  const [hasProducts, hasChildren] = await Promise.all([
    prisma.product.count({ where: { categoryId: id } }),
    prisma.category.count({ where: { parentId: id } }),
  ]);
  if (hasProducts || hasChildren) throw new Error("Move or delete this category's products and subcategories first.");
  await prisma.category.delete({ where: { id } });
  await removeStoredImage(category.imageUrl, "categories");
  revalidatePath("/");
  revalidatePath(`/category/${category.slug}`);
  revalidatePath("/admin/categories");
}
export async function saveAttribute(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Attribute name is required.");
  const slug = slugify(String(formData.get("slug") || name));
  const fieldType = String(formData.get("fieldType") || "text");
  if (!["text", "textarea", "number", "select", "checkbox", "date"].includes(fieldType)) throw new Error("Unsupported attribute field type.");
  const scope = String(formData.get("scope") || "GLOBAL");
  if (!["GLOBAL", "CATEGORY"].includes(scope)) throw new Error("Unsupported attribute scope.");
  const options = String(formData.get("options") || "").split(",").map(x => x.trim()).filter(Boolean);
  const config = { options, placeholder: String(formData.get("placeholder") || "") };
  const data = { name, slug, fieldType, config, scope, isRequired: formData.get("isRequired") === "on", isFilterable: formData.get("isFilterable") === "on", isSearchable: formData.get("isSearchable") === "on", isComparable: formData.get("isComparable") === "on", isVisible: formData.get("isVisible") === "on", sortOrder: Number(formData.get("sortOrder") || 0) };
  if (!Number.isInteger(data.sortOrder) || data.sortOrder < 0) throw new Error("Sort order must be a non-negative whole number.");
  const categoryIds = [...new Set(formData.getAll("categoryIds").map(value => String(value)).filter(Boolean))];
  if (id) {
    await prisma.$transaction(async tx => {
      await tx.attribute.update({ where: { id }, data });
      await tx.categoryAttribute.deleteMany({ where: { attributeId: id } });
      if (categoryIds.length) await tx.categoryAttribute.createMany({ data: categoryIds.map(categoryId => ({ categoryId, attributeId: id })) });
    });
  } else {
    await prisma.$transaction(async tx => {
      const attribute = await tx.attribute.create({ data });
      if (categoryIds.length) await tx.categoryAttribute.createMany({ data: categoryIds.map(categoryId => ({ categoryId, attributeId: attribute.id })) });
    });
  }
  revalidatePath("/admin/attributes"); redirect("/admin/attributes");
}
export async function deleteAttribute(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("Attribute ID is required.");
  await prisma.attribute.delete({ where: { id } });
  revalidatePath("/admin/attributes");
  revalidatePath("/admin/products");
}
export async function saveProduct(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const categoryId = String(formData.get("categoryId") || "");
  if (!name || !categoryId) throw new Error("Product name and category are required.");
  const attrsRaw = String(formData.get("attributes") || "{}");
  let attributes: Prisma.InputJsonValue = {};
  try {
    const parsed: unknown = JSON.parse(attrsRaw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    attributes = parsed as Prisma.InputJsonObject;
  } catch { throw new Error("Product attributes must be a valid JSON object."); }
  const basePrice = Number(formData.get("basePrice") || 0);
  const rawSalePrice = String(formData.get("salePrice") || "");
  const salePrice = rawSalePrice ? Number(rawSalePrice) : null;
  const stockQuantity = Number(formData.get("stockQuantity") || 0);
  const weightGrams = Number(formData.get("weightGrams") || 0);
  const allowedPaymentMethods = [...new Set(formData.getAll("allowedPaymentMethods").map(String))];
  const sku = String(formData.get("sku") || "").trim();
  const status = String(formData.get("status") || "PUBLISHED");
  if (!sku) throw new Error("Product SKU is required.");
  if (!Number.isFinite(basePrice) || basePrice < 0 || (salePrice !== null && (!Number.isFinite(salePrice) || salePrice < 0))) {
    throw new Error("Product prices must be valid non-negative amounts.");
  }
  if (!Number.isInteger(stockQuantity) || stockQuantity < 0) throw new Error("Stock quantity must be a non-negative whole number.");
  if (!Number.isInteger(weightGrams) || weightGrams < 1) throw new Error("Shipping weight must be a positive whole number of grams.");
  if (!allowedPaymentMethods.length || allowedPaymentMethods.some(method => !["COD", "BANK_TRANSFER"].includes(method))) {
    throw new Error("Select at least one supported payment method for this product.");
  }
  if (!["PUBLISHED", "DRAFT"].includes(status)) throw new Error("Unsupported product status.");
  const uploadedFiles = formData.getAll("images").filter((value): value is File => value instanceof File && value.size > 0);
  if (uploadedFiles.length > 10) throw new Error("You can upload up to 10 product images.");
  let galleryOrder: string[];
  try {
    const parsed: unknown = JSON.parse(String(formData.get("galleryOrder") || "[]"));
    if (!Array.isArray(parsed) || !parsed.every(item => typeof item === "string")) throw new Error();
    galleryOrder = parsed;
  } catch {
    throw new Error("Product image order is invalid. Refresh the form and try again.");
  }
  if (galleryOrder.length > 10 || new Set(galleryOrder).size !== galleryOrder.length) {
    throw new Error("A product can have up to 10 unique images.");
  }
  const existing = id ? await prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { priority: "asc" } } } }) : null;
  if (id && !existing) throw new Error("Product not found.");
  const existingImageUrls = new Map((existing?.images || []).map(image => [image.id, image.url]));
  if (existing?.imageUrl && ![...existingImageUrls.values()].includes(existing.imageUrl)) {
    existingImageUrls.set("__legacy__", existing.imageUrl);
  }
  const orderedFiles: number[] = [];
  const galleryUrls: (string | null)[] = galleryOrder.map(token => {
    if (token.startsWith("existing:")) {
      const url = existingImageUrls.get(token.slice("existing:".length));
      if (!url) throw new Error("An existing product image was not found. Refresh the form and try again.");
      return url;
    }
    if (token.startsWith("file:")) {
      const index = Number(token.slice("file:".length));
      if (!Number.isInteger(index) || index < 0 || index >= uploadedFiles.length || orderedFiles.includes(index)) {
        throw new Error("A selected product image is invalid. Refresh the form and try again.");
      }
      orderedFiles.push(index);
      return null;
    }
    throw new Error("Product image order is invalid. Refresh the form and try again.");
  });
  if (orderedFiles.length !== uploadedFiles.length) throw new Error("Some selected product images are missing from the gallery.");
  const savedPaths: string[] = [];
  const imageRecords: { url: string; priority: number }[] = [];
  try {
    const uploadedUrls: string[] = [];
    for (const file of uploadedFiles) {
      const savedImage = await storeUploadedImage(file, "products");
      savedPaths.push(savedImage.path);
      uploadedUrls.push(savedImage.url);
    }

    const finalGallery = galleryUrls.map((url, index) => url || uploadedUrls[Number(galleryOrder[index].slice("file:".length))]);
    finalGallery.forEach((url, priority) => imageRecords.push({ url, priority }));
    const imageUrl = imageRecords[0]?.url || null;
    const data = { name, slug: slugify(String(formData.get("slug") || name)), sku, categoryId, shortDescription: String(formData.get("shortDescription") || ""), description: String(formData.get("description") || ""), basePrice, salePrice, stockQuantity, weightGrams, allowedPaymentMethods, imageUrl, attributes, status, isFeatured: formData.get("isFeatured") === "on", isDeal: formData.get("isDeal") === "on", isNewArrival: formData.get("isNewArrival") === "on" };
    if (id) {
      await prisma.product.update({
        where: { id },
        data: { ...data, images: { deleteMany: {}, create: imageRecords } },
      });
    } else {
      await prisma.product.create({
        data: { ...data, images: { create: imageRecords } },
      });
    }
  } catch (error) {
    await Promise.all(savedPaths.map(filePath => unlink(filePath)));
    throw error;
  }
  if (existing) {
    const retainedUrls = new Set(imageRecords.map(image => image.url));
    const previousImages = new Set(existing.images.map(image => image.url));
    if (existing.imageUrl) previousImages.add(existing.imageUrl);
    await Promise.all([...previousImages].filter(url => !retainedUrls.has(url)).map(url => removeStoredImage(url, "products")));
  }
  if (existing) revalidatePath(`/product/${existing.slug}`);
  revalidatePath(`/product/${slugify(String(formData.get("slug") || name))}`);
  revalidatePath("/"); revalidatePath("/admin"); revalidatePath("/admin/products"); redirect("/admin/products");
}
export async function deleteProduct(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("Product ID is required.");
  const product = await prisma.product.findUnique({ where: { id }, include: { images: true, _count: { select: { orderItems: true } } } });
  if (!product) throw new Error("Product not found.");
  if (product._count.orderItems) throw new Error("This product is part of an order and cannot be deleted. Set it to Draft instead.");
  await prisma.product.delete({ where: { id } });
  const imageUrls = product.images.map(image => image.url);
  if (product.imageUrl) imageUrls.push(product.imageUrl);
  await Promise.all(imageUrls.map(url => removeStoredImage(url, "products")));
  revalidatePath(`/product/${product.slug}`);
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
}
export async function updateProductCampaignFlags(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("Product ID is required.");
  await prisma.product.update({
    where: { id },
    data: {
      isDeal: formData.get("isDeal") === "on",
      isNewArrival: formData.get("isNewArrival") === "on",
    },
  });
  revalidatePath("/");
  revalidatePath("/admin/products");
}
export async function saveBanner(formData: FormData) {
  await guard();
  const image = formData.get("image");
  if (!(image instanceof File) || image.size === 0) throw new Error("Choose a banner image to upload.");

  const altText = String(formData.get("altText") || "").trim();
  if (!altText) throw new Error("Banner alternative text is required.");
  const sortOrder = Number(formData.get("sortOrder") || 0);
  if (!Number.isInteger(sortOrder) || sortOrder < 0) throw new Error("Banner order must be a non-negative whole number.");

  const rawLinkUrl = String(formData.get("linkUrl") || "").trim();
  let linkUrl: string | null = null;
  if (rawLinkUrl.startsWith("/") && !rawLinkUrl.startsWith("//")) {
    linkUrl = rawLinkUrl;
  } else if (rawLinkUrl) {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawLinkUrl);
    } catch {
      throw new Error("Banner link must be a site path or an absolute HTTP(S) URL.");
    }
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      throw new Error("Banner link must use HTTP or HTTPS.");
    }
    linkUrl = parsedUrl.toString();
  }

  let savedImage: Awaited<ReturnType<typeof storeUploadedImage>> | undefined;
  try {
    savedImage = await storeUploadedImage(image, "banners");
    await prisma.storeBanner.create({
      data: {
        imageUrl: savedImage.url,
        altText,
        linkUrl,
        sortOrder,
        isActive: formData.get("isActive") === "on",
      },
    });
  } catch (error) {
    if (savedImage) await unlink(savedImage.path);
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/admin/banners");
  redirect("/admin/banners");
}

export async function updateBannerSettings(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  const altText = String(formData.get("altText") || "").trim();
  if (!altText) throw new Error("Banner alternative text is required.");
  const sortOrder = Number(formData.get("sortOrder"));
  if (!Number.isInteger(sortOrder) || sortOrder < 0) throw new Error("Banner order must be a non-negative whole number.");
  const rawLinkUrl = String(formData.get("linkUrl") || "").trim();
  let linkUrl: string | null = null;
  if (rawLinkUrl.startsWith("/") && !rawLinkUrl.startsWith("//")) linkUrl = rawLinkUrl;
  else if (rawLinkUrl) {
    let parsedUrl: URL;
    try { parsedUrl = new URL(rawLinkUrl); } catch { throw new Error("Banner link must be a site path or an absolute HTTP(S) URL."); }
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") throw new Error("Banner link must use HTTP or HTTPS.");
    linkUrl = parsedUrl.toString();
  }
  const banner = await prisma.storeBanner.findUnique({ where: { id } });
  if (!banner) throw new Error("Banner not found.");
  const image = formData.get("image");
  const imageFile = image instanceof File && image.size > 0 ? image : undefined;
  let savedImage: Awaited<ReturnType<typeof storeUploadedImage>> | undefined;
  try {
    if (imageFile) savedImage = await storeUploadedImage(imageFile, "banners");
    await prisma.storeBanner.update({
      where: { id },
      data: { altText, linkUrl, sortOrder, isActive: formData.get("isActive") === "on", ...(savedImage ? { imageUrl: savedImage.url } : {}) },
    });
  } catch (error) {
    if (savedImage) await unlink(savedImage.path);
    throw error;
  }
  if (savedImage) await removeStoredImage(banner.imageUrl, "banners");
  revalidatePath("/");
  revalidatePath("/admin/banners");
}

export async function deleteBanner(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  const banner = await prisma.storeBanner.findUnique({ where: { id } });
  if (!banner) throw new Error("Banner not found.");

  await prisma.storeBanner.delete({ where: { id } });
  await removeStoredImage(banner.imageUrl, "banners");
  revalidatePath("/");
  revalidatePath("/admin/banners");
}

export async function updateOrderStatus(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  const paymentStatus = String(formData.get("paymentStatus") || "");
  const allowedStatuses = new Set(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]);
  const allowedPaymentStatuses = new Set(["PENDING", "PAID", "FAILED", "REFUNDED"]);
  if (!allowedStatuses.has(status) || !allowedPaymentStatuses.has(paymentStatus)) throw new Error("Invalid order or payment status.");
  await prisma.order.update({ where: { id }, data: { status, paymentStatus } });
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

export async function saveCustomer(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const emailValue = String(formData.get("email") || "").trim().toLowerCase();
  if (!name || !phone) throw new Error("Customer name and phone number are required.");
  if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) throw new Error("Enter a valid customer email address.");
  const data = { name, phone, email: emailValue || null };
  if (id) {
    await prisma.customer.update({ where: { id }, data });
  } else {
    await prisma.customer.create({ data });
  }
  revalidatePath("/admin/customers");
  revalidatePath("/admin");
  redirect("/admin/customers");
}

export async function deleteCustomer(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  const customer = await prisma.customer.findUnique({ where: { id }, include: { _count: { select: { orders: true } } } });
  if (!customer) throw new Error("Customer not found.");
  if (customer._count.orders) throw new Error("Customers with order history cannot be deleted.");
  await prisma.customer.delete({ where: { id } });
  revalidatePath("/admin/customers");
  revalidatePath("/admin");
}

export async function saveDeliveryRate(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  const province = String(formData.get("province") || "");
  const minKgRaw = String(formData.get("minWeightKg") || "");
  const minKg = Number(minKgRaw);
  const maxKgRaw = String(formData.get("maxWeightKg") || "");
  const amountRaw = String(formData.get("amount") || "");
  const amount = Number(amountRaw);
  const minWeightGrams = Math.round(minKg * 1000);
  const maxWeightGrams = maxKgRaw ? Math.round(Number(maxKgRaw) * 1000) : null;

  if (!provinces.some(([code]) => code === province)) throw new Error("Choose a supported province.");
  if (!minKgRaw.trim() || !Number.isFinite(minKg) || minKg < 0 || Math.abs(minKg * 1000 - minWeightGrams) > 0.000001) {
    throw new Error("Minimum weight must be a non-negative value with up to 3 decimal places.");
  }
  if (maxKgRaw && (!Number.isFinite(Number(maxKgRaw)) || maxWeightGrams === null || Math.abs(Number(maxKgRaw) * 1000 - maxWeightGrams) > 0.000001 || maxWeightGrams <= minWeightGrams)) {
    throw new Error("Maximum weight must be greater than the minimum weight.");
  }
  if (!amountRaw.trim() || !Number.isFinite(amount) || amount < 0) throw new Error("Delivery fee must be a non-negative amount.");

  const existingRates = await prisma.deliveryRate.findMany({ where: { province, ...(id ? { id: { not: id } } : {}) } });
  const overlaps = existingRates.some(rate =>
    (maxWeightGrams === null || rate.minWeightGrams < maxWeightGrams) &&
    (rate.maxWeightGrams === null || minWeightGrams < rate.maxWeightGrams),
  );
  if (overlaps) throw new Error("This weight band overlaps an existing rate for the selected province.");

  const data = { province, minWeightGrams, maxWeightGrams, amount };
  if (id) await prisma.deliveryRate.update({ where: { id }, data });
  else await prisma.deliveryRate.create({ data });
  revalidatePath("/admin/shipping");
  revalidatePath("/checkout");
  redirect("/admin/shipping");
}

export async function deleteDeliveryRate(formData: FormData) {
  await guard();
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("Delivery rate ID is required.");
  await prisma.deliveryRate.delete({ where: { id } });
  revalidatePath("/admin/shipping");
  revalidatePath("/checkout");
}
