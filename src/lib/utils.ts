export function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
export function money(value: unknown) {
  return new Intl.NumberFormat("en-LK", { style: "currency", currency: process.env.NEXT_PUBLIC_CURRENCY || "LKR", maximumFractionDigits: 2 }).format(Number(value || 0));
}
