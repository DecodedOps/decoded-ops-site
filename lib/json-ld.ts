// JSON for a <script type="application/ld+json"> body. Escaping < stops a "</script>" in
// hub-supplied text from closing the tag; JSON.parse still returns the original value.
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
