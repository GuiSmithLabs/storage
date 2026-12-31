// Quem fez uma ação: usuário do painel, token de aplicação ou o próprio sistema
export interface Actor {
  type: "USER" | "TOKEN" | "SYSTEM";
  id: string | null;
  name: string;
}

export const SYSTEM_ACTOR: Actor = { type: "SYSTEM", id: null, name: "system" };
