import React from "react";

export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | (Record<string, unknown> | null)[] | null;
}) {
  if (!data) return null;
  const items = Array.isArray(data)
    ? data.filter((item): item is Record<string, unknown> => Boolean(item))
    : [data];
  if (items.length === 0) return null;

  return (
    <>
      {items.map((item, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(item).replace(/</g, "\\u003c"),
          }}
        />
      ))}
    </>
  );
}
