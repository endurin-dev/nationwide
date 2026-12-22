import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { paymentMethods, provinces } from "@/lib/checkout-config";

export { paymentMethods, provinces } from "@/lib/checkout-config";

export const checkoutItemsSchema = z.array(z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
})).min(1).max(50);

export const checkoutProvinceSchema = z.enum(provinces.map(([code]) => code) as [string, ...string[]]);

export class CheckoutError extends Error {}

export async function resolveCheckout(itemsInput: unknown, provinceInput: unknown) {
  const parsedItems = checkoutItemsSchema.safeParse(itemsInput);
  const parsedProvince = checkoutProvinceSchema.safeParse(provinceInput);
  if (!parsedItems.success || !parsedProvince.success) {
    throw new CheckoutError("Please select a province and provide valid cart quantities.");
  }

  const quantities = new Map<string, number>();
  for (const item of parsedItems.data) {
    const quantity = (quantities.get(item.productId) || 0) + item.quantity;
    if (quantity > 50) throw new CheckoutError("A product quantity cannot exceed 50.");
    quantities.set(item.productId, quantity);
  }

  const products = await prisma.product.findMany({
    where: { id: { in: [...quantities.keys()] }, status: "PUBLISHED" },
  });
  if (products.length !== quantities.size) throw new CheckoutError("A product is no longer available.");

  const items = products.map(product => ({
    product,
    quantity: quantities.get(product.id)!,
    price: Number(product.salePrice ?? product.basePrice),
    line: Number(product.salePrice ?? product.basePrice) * quantities.get(product.id)!,
  }));
  const unavailableItem = items.find(item => item.product.stockQuantity < item.quantity);
  if (unavailableItem) throw new CheckoutError(`Insufficient stock for ${unavailableItem.product.name}. Please update your cart.`);
  const totalWeightGrams = items.reduce((total, item) => total + item.product.weightGrams * item.quantity, 0);
  const deliveryRate = await prisma.deliveryRate.findFirst({
    where: {
      province: parsedProvince.data,
      minWeightGrams: { lte: totalWeightGrams },
      OR: [{ maxWeightGrams: null }, { maxWeightGrams: { gt: totalWeightGrams } }],
    },
    orderBy: { minWeightGrams: "desc" },
  });
  if (!deliveryRate) {
    throw new CheckoutError("Delivery is not configured for this province and order weight. Please contact the store.");
  }

  const allowedPaymentMethods = Object.keys(paymentMethods).filter(method =>
    items.every(item => item.product.allowedPaymentMethods.includes(method)),
  ) as (keyof typeof paymentMethods)[];
  if (!allowedPaymentMethods.length) {
    throw new CheckoutError("The items in your cart have no payment method in common. Please contact the store.");
  }

  const subtotal = Math.round(items.reduce((total, item) => total + item.line, 0) * 100) / 100;
  const deliveryFee = Number(deliveryRate.amount);
  const total = Math.round((subtotal + deliveryFee) * 100) / 100;
  return {
    items,
    province: parsedProvince.data,
    totalWeightGrams,
    allowedPaymentMethods,
    subtotal,
    deliveryFee,
    total,
  };
}
