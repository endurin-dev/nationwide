import { NextResponse } from "next/server";
import { z } from "zod";
import { CheckoutError, resolveCheckout } from "@/lib/checkout";

const requestSchema = z.object({ items: z.unknown(), province: z.unknown() });

export async function POST(request: Request) {
  try {
    const body = requestSchema.parse(await request.json());
    const quote = await resolveCheckout(body.items, body.province);
    return NextResponse.json({
      subtotal: quote.subtotal,
      deliveryFee: quote.deliveryFee,
      total: quote.total,
      totalWeightGrams: quote.totalWeightGrams,
      allowedPaymentMethods: quote.allowedPaymentMethods,
    });
  } catch (error) {
    if (error instanceof CheckoutError || error instanceof z.ZodError) {
      return NextResponse.json({ error: error instanceof CheckoutError ? error.message : "Invalid checkout request." }, { status: 400 });
    }
    console.error("Checkout quote failed", error);
    return NextResponse.json({ error: "Could not calculate delivery and payment options." }, { status: 500 });
  }
}
