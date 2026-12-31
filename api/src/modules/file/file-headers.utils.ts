// Só estes abrem no navegador; o resto, inclusive SVG e HTML, é baixado
export const INLINE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "application/pdf",
]);

export function fileHeaders(
  file: { name: string; mimeType: string },
  download = false,
) {
  const inline = !download && INLINE_TYPES.has(file.mimeType);
  const encoded = encodeURIComponent(file.name).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return {
    "Content-Type": inline ? file.mimeType : "application/octet-stream",
    "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encoded}`,
    "X-Content-Type-Options": "nosniff",
    // Exclusão precisa valer logo, então o cache é curto
    "Cache-Control": "public, max-age=300",
  };
}
