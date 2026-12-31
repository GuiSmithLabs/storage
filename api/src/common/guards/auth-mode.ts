export const AUTH_MODE_KEY = "authMode";

// Each name is both the Passport strategy name and the Swagger security scheme name
export const JWT_AUTH = "jwt";
export const PROJECT_TOKEN_AUTH = "project-token";

export enum AuthMode {
  // User JWT issued at login
  ADMIN = "admin",
  // Project token; the project id is injected into the request
  PROJECT = "project",
  // Either of the above; project id is injected only when a project token was used
  ANY = "any",
}

// Passport tries the names in order and accepts the first that succeeds
export const AUTH_MODE_NAMES: Record<AuthMode, string[]> = {
  [AuthMode.ADMIN]: [JWT_AUTH],
  [AuthMode.PROJECT]: [PROJECT_TOKEN_AUTH],
  [AuthMode.ANY]: [JWT_AUTH, PROJECT_TOKEN_AUTH],
};
