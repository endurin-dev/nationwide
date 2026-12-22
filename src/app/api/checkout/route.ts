import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { CheckoutError, checkoutItemsSchema, checkoutProvinceSchema, paymentMethods, resolveCheckout } from "@/lib/checkout";
import { prisma } from "@/lib/prisma";

const orderSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(5).max(40),
  email: z.string().trim().max(254).email().or(z.literal("")),
  address: z.string().trim().min(1).max(300),
  city: z.string().trim().min(1).max(120),
  district: z.string().trim().max(120),
  province: checkoutProvinceSchema,
  notes: z.string().trim().max(1000),
  paymentMethod: z.enum(["COD", "BANK_TRANSFER"]),
  items: checkoutItemsSchema,
});

export async function POST(request: Request) {
  try {
    const body = orderSchema.parse(await request.json());
    const quote = await resolveCheckout(body.items, body.province);
    if (!quote.allowedPaymentMethods.includes(body.paymentMethod)) {
      throw new CheckoutError("That payment method is not allowed for every item in your cart. Refresh checkout and choose another.");
    }

    const order = await prisma.$transaction(async tx => {
      for (const item of quote.items) {
        const result = await tx.product.updateMany({
          where: { id: item.product.id, status: "PUBLISHED", stockQuantity: { gte: item.quantity } },
          data: { stockQuantity: { decrement: item.quantity } },
        });
        if (!result.count) throw new CheckoutError(`Insufficient stock for ${item.product.name}. Please update your cart.`);
      }

      const customer = await tx.customer.create({
        data: {
          name: body.name,
          email: body.email || null,
          phone: body.phone,
          addresses: { create: { line1: body.address, city: body.city, district: body.district || null } },
        },
      });

      return tx.order.create({
        data: {
          orderNumber: `ORD-${randomBytes(5).toString("hex").toUpperCase()}`,
          customerId: customer.id,
          paymentMethod: body.paymentMethod,
          paymentStatus: "PENDING",
          subtotal: quote.subtotal,
          deliveryFee: quote.deliveryFee,
          total: quote.total,
          addressText: [body.address, body.city, body.district, body.province].filter(Boolean).join(", "),
          notes: body.notes || null,
          items: {
            create: quote.items.map(item => ({
              productId: item.product.id,
              productName: item.product.name,
              sku: item.product.sku,
              unitPrice: item.price,
              quantity: item.quantity,
              lineTotal: item.line,
            })),
          },
        },
      });
    });

    return NextResponse.json({ orderNumber: order.orderNumber, total: quote.total });
  } catch (error) {
    if (error instanceof CheckoutError || error instanceof z.ZodError) {
      return NextResponse.json({ error: error instanceof CheckoutError ? error.message : "Please check your details and try again." }, { status: 400 });
    }
    console.error("Order placement failed", error);
    return NextResponse.json({ error: "Could not place your order. Please try again." }, { status: 500 });
  }
}
