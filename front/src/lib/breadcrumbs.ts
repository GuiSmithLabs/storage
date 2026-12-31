import { ROUTES, SEGMENT_LABEL_KEYS } from "./routes";

export interface Crumb {
  labelKey?: string;
  // Segmento sem tradução cadastrada: exibido como veio da URL
  label?: string;
  href: string;
}

// Um item por segmento da URL (ex.: /users/edit/ -> Usuários > Editar)
export function buildBreadcrumbs(pathname: string): Crumb[] {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [{ labelKey: "nav.users", href: ROUTES.home }];

  return segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}/`;
    const labelKey = SEGMENT_LABEL_KEYS[segment];
    return labelKey ? { labelKey, href } : { label: segment, href };
  });
}
