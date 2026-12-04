/**
 * Shared client-side form validation helpers (Vietnamese messages).
 * Used with `<form noValidate>` so browsers never show default popup tooltips.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export function isValidEmail(val: string): boolean {
  return EMAIL_RE.test(val.trim());
}

export function isValidEmailList(val: string): boolean {
  const parts = val
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return false;
  return parts.every((item) => EMAIL_RE.test(item));
}

export function isValidVnPhone(val: string): boolean {
  const digits = val.replace(/[\s.\-()]/g, "");
  // Accept Vietnamese mobile/landline: 0xxxxxxxxx (9-11 digits) or +84xxxxxxxxx
  return /^(0\d{8,10}|\+84\d{8,10})$/.test(digits);
}

export function isValidHttpUrl(val: string): boolean {
  return URL_RE.test(val.trim());
}

export function fieldBorderClass(hasError?: string): string {
  return hasError
    ? "border-rose-500 focus:border-rose-600 focus-within:border-rose-600"
    : "border-card-border focus:border-foreground focus-within:border-foreground";
}
