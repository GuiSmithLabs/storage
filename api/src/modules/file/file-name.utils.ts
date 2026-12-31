const MAX_NAME = 255;

// O nome enviado pode trazer caminho ou caracteres de controle
export function cleanFileName(original: string): string {
  const base = original.split(/[/\\]/).pop() ?? "";
  // eslint-disable-next-line no-control-regex
  const name = base.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!name || name === "." || name === "..") return "file";
  if (name.length <= MAX_NAME) return name;

  const extension = extensionOf(name).slice(0, 20);
  return name.slice(0, MAX_NAME - extension.length) + extension;
}

// Ponto inicial não é extensão (".env")
const extensionOf = (name: string) => {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot) : "";
};

// Começo comum a um nome e às suas versões numeradas, mesmo quando o sufixo encurta o nome
export const namePrefix = (name: string) =>
  name.slice(
    0,
    Math.min(name.length - extensionOf(name).length, MAX_NAME - 40),
  );

// "foto.png" -> "foto (2).png"
export function numberedName(name: string, number: number): string {
  const extension = extensionOf(name);
  const stem = name.slice(0, name.length - extension.length);
  const suffix = ` (${number})${extension}`;
  return stem.slice(0, MAX_NAME - suffix.length) + suffix;
}
