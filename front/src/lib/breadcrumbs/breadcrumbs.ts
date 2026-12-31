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

// No explorador a trilha usa nomes, que só a própria tela conhece
export function browseCrumbs(
  project: { id: string; name: string } | null,
  path: { id: string; name: string }[] = [],
): Crumb[] {
  const root: Crumb = { labelKey: "nav.files", href: ROUTES.browse() };
  if (!project) return [root];
  return [
    root,
    { label: project.name, href: ROUTES.browse(project.id) },
    ...path.map(({ id, name }) => ({ label: name, href: ROUTES.browse(project.id, id) })),
  ];
}

// Um item por segmento da URL (ex.: /users/edit/ -> Usuários > Editar)
export function buildBreadcrumbs(pathname: string, query?: URLSearchParams): Crumb[] {
  const type = query?.get("type");
  const id = query?.get("id");
  if (pathname.startsWith("/history") && type && id) return historyCrumbs(type, id);

  const segments = pathname.split("/").filter(Boolean);
  // O explorador desenha a própria trilha
  if (segments[0] === "browse") return [];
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
