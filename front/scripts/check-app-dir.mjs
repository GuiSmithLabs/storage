// Dentro de src/app tudo vira rota. Só arquivos especiais do App Router podem ficar ali;
// componentes, hooks, clients e utilitários pertencem a outras pastas de src/.
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const APP_DIR = "src/app";
const ALLOWED = new Set([
  "page.tsx",
  "layout.tsx",
  "template.tsx",
  "loading.tsx",
  "error.tsx",
  "global-error.tsx",
  "not-found.tsx",
  "default.tsx",
  "favicon.ico",
  "icon.png",
]);

const offenders = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path);
    else if (!ALLOWED.has(entry)) offenders.push(relative(".", path));
  }
};
walk(APP_DIR);

if (offenders.length > 0) {
  console.error(
    "Arquivos que não são páginas dentro de src/app:\n" +
      offenders.map((o) => ` - ${o}`).join("\n"),
  );
  process.exit(1);
}
console.log("src/app contém apenas arquivos de rota.");
