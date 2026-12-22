export const provinces = [
  ["WP", "Western Province"],
  ["CP", "Central Province"],
  ["SP", "Southern Province"],
  ["NP", "Northern Province"],
  ["EP", "Eastern Province"],
  ["NWP", "North Western Province"],
  ["NCP", "North Central Province"],
  ["UP", "Uva Province"],
  ["SG", "Sabaragamuwa Province"],
  ["OTHER", "Other"],
] as const;

export const paymentMethods = {
  COD: "Cash on delivery",
  BANK_TRANSFER: "Bank transfer (manual confirmation)",
} as const;
