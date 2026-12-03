import React from "react";
import { isRichHtml, sanitizeRichHtml } from "@/lib/sanitizeHtml";

interface RichContentProps {
  content: string;
  className?: string;
}

/**
 * Renders both legacy plain-text content and new Rich HTML content cleanly
 * with crisp typography for headings, bold, italic, underline, links, lists, quotes, and images.
 */
export function RichContent({ content, className = "" }: RichContentProps) {
  if (!content || !content.trim()) return null;

  if (!isRichHtml(content)) {
    return (
      <div className={`whitespace-pre-line text-[15.5px] leading-[1.8] text-foreground/85 ${className}`}>
        {content}
      </div>
    );
  }

  const safeHtml = sanitizeRichHtml(content);

  return (
    <div
      className={`rich-content text-[15.5px] leading-[1.8] text-foreground/85 ${className}`}
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}
