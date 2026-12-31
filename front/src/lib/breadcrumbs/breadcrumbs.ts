import { HISTORY_TYPES, ROUTES, SEGMENT_LABEL_KEYS } from "@/lib/routes/routes";

export interface Crumb {
  labelKey?: string;
  // Segmento sem tradução cadastrada: exibido como veio da URL
  label?: string;
  // Sem href: o item não leva a lugar nenhum
  href?: string;
}

// No histórico o caminho é sempre o mesmo: quem diz o que se vê é a query (?type=user&id=...)
function historyCrumbs(type: string, id: string): Crumb[] {
  const known = Object.hasOwn(HISTORY_TYPES, type) ? HISTORY_TYPES[type] : undefined;
  return [
    { labelKey: "nav.history" },
    known ? { labelKey: known.labelKey, href: known.list } : { label: type },
    { label: id },
  ];
}

// Um item por segmento da URL (ex.: /users/edit/ -> Usuários > Editar)
export function buildBreadcrumbs(pathname: string, query?: URLSearchParams): Crumb[] {
  const type = query?.get("type");
  const id = query?.get("id");
  if (pathname.startsWith("/history") && type && id) return historyCrumbs(type, id);

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [{ labelKey: "nav.projects", href: ROUTES.home }];

  const crumbs: Crumb[] = segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}/`;
    const labelKey = SEGMENT_LABEL_KEYS[segment];
    return labelKey ? { labelKey, href } : { label: segment, href };
  });

  // Telas de um registro (/…/edit/?id=…) terminam no ID dele
  if (id && segments.at(-1) === "edit") {
    crumbs[crumbs.length - 1].href = undefined;
    crumbs.push({ label: id });
  }
  return crumbs;
}
