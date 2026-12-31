// As mesmas imagens que a API entrega para abrir no navegador
const TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

export const isViewableImage = (mimeType: string) => TYPES.includes(mimeType);
