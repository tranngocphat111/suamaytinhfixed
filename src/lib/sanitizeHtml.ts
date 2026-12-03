const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "del",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "img",
  "hr",
  "div",
  "span",
]);

export function isRichHtml(text: string): boolean {
  return /<\/?(p|div|br|strong|b|em|i|u|s|del|strike|h2|h3|h4|ul|ol|li|blockquote|a|img|hr)\b/i.test(
    text
  );
}

/**
 * Lightweight, SSR-safe HTML sanitizer that keeps clean formatting
 * (headings, bold, italic, underline, strike, links, lists, quotes, images)
 * while stripping scripts, event handlers, javascript: URLs, and messy inline styles.
 */
export function sanitizeRichHtml(raw: string): string {
  if (!raw) return "";

  let html = raw
    // Remove script, style, iframe, object, embed blocks completely
    .replace(/<(script|style|iframe|object|embed|noscript)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  // Normalize tags & keep only safe attributes
  html = html.replace(/<\/?([a-zA-Z0-9]+)(\s[^>]*)?\/?>/g, (match, tagName, attrs = "") => {
    const tag = String(tagName).toLowerCase();
    const isClosing = match.startsWith("</");

    // Map h1 pasted from news sites down to h2 so article keeps single H1
    const normalizedTag = tag === "h1" ? "h2" : tag;

    if (!ALLOWED_TAGS.has(normalizedTag)) {
      return "";
    }

    if (isClosing) {
      return `</${normalizedTag}>`;
    }

    if (normalizedTag === "br" || normalizedTag === "hr") {
      return `<${normalizedTag} />`;
    }

    if (normalizedTag === "a") {
      const hrefMatch = String(attrs).match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = (hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || "").trim();
      const safeHref = /^(https?:\/\/|mailto:|tel:|\/)/i.test(href) ? href : "";
      if (!safeHref) return "<a>";
      const isExternal = /^https?:\/\//i.test(safeHref);
      return isExternal
        ? `<a href="${safeHref.replace(/"/g, "&quot;")}" target="_blank" rel="noopener noreferrer">`
        : `<a href="${safeHref.replace(/"/g, "&quot;")}">`;
    }

    if (normalizedTag === "img") {
      const srcMatch = String(attrs).match(/src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const altMatch = String(attrs).match(/alt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const src = (srcMatch?.[1] || srcMatch?.[2] || srcMatch?.[3] || "").trim();
      const alt = (altMatch?.[1] || altMatch?.[2] || "").trim();
      if (!/^(https?:\/\/|\/)/i.test(src)) return "";
      return `<img src="${src.replace(/"/g, "&quot;")}" alt="${alt.replace(/"/g, "&quot;")}" />`;
    }

    return `<${normalizedTag}>`;
  });

  return html.trim();
}
