import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "fixed_admin_session";
export const ADMIN_STORAGE_KEY = "fixed_admin_session";
// Browser max cookie lifetime (400 days); token itself has no expiry (exp: 0)
// and is persisted in localStorage until explicit logout.
const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 400;

export type UserRole = "ADMIN" | "EDITOR";

export interface AdminSessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  exp: number;
}

export function isAdminRole(role?: string | null): boolean {
  return role === "ADMIN";
}

export function isStaffRole(role?: string | null): boolean {
  return role === "ADMIN" || role === "EDITOR";
}

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    "fixed_fallback_dev_secret_change_in_production_2026"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hmacSign(data: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return toBase64Url(new Uint8Array(sig));
}

export async function createSessionToken(
  user: Omit<AdminSessionPayload, "exp">
): Promise<string> {
  const payload: AdminSessionPayload = {
    ...user,
    exp: 0, // Persistent session — never expires until explicit logout
  };
  const encoded = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await hmacSign(encoded);
  return `${encoded}.${sig}`;
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  try {
    const expectedSig = await hmacSign(encoded);
    if (sig !== expectedSig) return null;
    const json = new TextDecoder().decode(fromBase64Url(encoded));
    const payload = JSON.parse(json) as AdminSessionPayload;
    if (
      typeof payload.exp === "number" &&
      payload.exp > 0 &&
      payload.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/** Requires ADMIN role specifically (returns null if unauthenticated or EDITOR) */
export async function requireAdminRole(): Promise<AdminSessionPayload | null> {
  const session = await getAdminSession();
  if (!session || session.role !== "ADMIN") return null;
  return session;
}

export function getCookieOptions(request?: Request) {
  const forwardedProto = request?.headers.get("x-forwarded-proto");
  const isHttps =
    forwardedProto === "https" ||
    Boolean(request?.url?.startsWith("https://"));
  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax" as const,
    path: "/",
    maxAge: COOKIE_MAX_AGE_SEC,
  };
}
