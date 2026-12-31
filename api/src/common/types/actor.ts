// Quem fez uma ação: usuário do painel, token de aplicação ou o próprio sistema
export interface Actor {
  type: "USER" | "TOKEN" | "SYSTEM";
  id: string | null;
  name: string;
  // Só em token: a aplicação à qual ele pertence
  projectId?: string;
}

export const SYSTEM_ACTOR: Actor = { type: "SYSTEM", id: null, name: "system" };
