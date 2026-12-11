import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "development-only-secret-change-this-before-deploying");
const COOKIE = "commerce_admin";
export async function createAdminSession() {
  const token = await new SignJWT({ role: "ADMIN" }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(secret);
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export async function isAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  try { const { payload } = await jwtVerify(token, secret); return payload.role === "ADMIN"; } catch { return false; }
}
export async function destroyAdminSession() { (await cookies()).delete(COOKIE); }
