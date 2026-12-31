export const ROUTES = {
  home: "/projects/",
  login: "/login/",
  users: "/users/",
  newUser: "/users/new/",
  editUser: (id: string) => `/users/edit/?id=${encodeURIComponent(id)}`,
  projects: "/projects/",
  newProject: "/projects/new/",
  editProject: (id: string) => `/projects/edit/?id=${encodeURIComponent(id)}`,
  browse: (projectId?: string, folderId?: string | null) => {
    const query = new URLSearchParams(projectId ? { projectId } : {});
    if (projectId && folderId) query.set("folderId", folderId);
    return projectId ? `/browse/?${query}` : "/browse/";
  },
  history: (type: string, id: string) =>
    `/history/?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`,
} as const;

// Tipos de registro com histórico: rótulo e listagem
export const HISTORY_TYPES: Record<string, { labelKey: string; list: string }> = {
  user: { labelKey: "history.types.user", list: ROUTES.users },
  project: { labelKey: "history.types.project", list: ROUTES.projects },
  token: { labelKey: "history.types.token", list: ROUTES.projects },
  folder: { labelKey: "history.types.folder", list: ROUTES.browse() },
  file: { labelKey: "history.types.file", list: ROUTES.browse() },
};

// Chave de tradução do rótulo de cada segmento de URL, usada nos breadcrumbs
export const SEGMENT_LABEL_KEYS: Record<string, string> = {
  users: "nav.users",
  projects: "nav.projects",
  browse: "nav.files",
  history: "nav.history",
  new: "common.newBreadcrumb",
  edit: "common.editBreadcrumb",
};
