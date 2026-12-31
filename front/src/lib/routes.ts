export const ROUTES = {
  home: "/users/",
  login: "/login/",
  users: "/users/",
  newUser: "/users/new/",
  editUser: (id: string) => `/users/edit/?id=${encodeURIComponent(id)}`,
  history: (type: string, id: string) =>
    `/history/?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`,
} as const;

// Tipos de registro com histórico: rótulo e listagem
export const HISTORY_TYPES: Record<string, { labelKey: string; list: string }> = {
  user: { labelKey: "history.types.user", list: ROUTES.users },
};

// Chave de tradução do rótulo de cada segmento de URL, usada nos breadcrumbs
export const SEGMENT_LABEL_KEYS: Record<string, string> = {
  users: "nav.users",
  history: "nav.history",
  new: "common.newBreadcrumb",
  edit: "common.editBreadcrumb",
};
