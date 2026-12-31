import type { Prisma } from "../../generated/prisma/client.js";

// Totais guardados em `folders.size` e `projects.size`, sempre dentro da transação da mudança.
// SQL direto para somar no banco sem mexer em `updatedAt` (quem guarda arquivo não editou a pasta)
type Db = Prisma.TransactionClient;

// Uma mudança de arquivos ou pastas por vez em cada aplicação: sem isso, mover e enviar ao mesmo
// tempo somariam na árvore errada. Devolve false quando a aplicação não existe
export async function lockProject(db: Db, projectId: string): Promise<boolean> {
  const rows = await db.$queryRaw<unknown[]>`
    SELECT id FROM projects WHERE id = ${projectId}::uuid FOR NO KEY UPDATE`;
  return rows.length > 0;
}

export async function addToProject(
  db: Db,
  projectId: string,
  bytes: number,
): Promise<void> {
  await db.$executeRaw`
    UPDATE projects SET size = size + ${bytes} WHERE id = ${projectId}::uuid`;
}

// Soma na pasta e em todas acima dela; a raiz da aplicação não é uma pasta
export async function addToFolders(
  db: Db,
  folderId: string | null,
  bytes: number | bigint,
): Promise<void> {
  if (!folderId || !bytes) return;
  await db.$executeRaw`
    WITH RECURSIVE chain AS (
      SELECT id, parent_id FROM folders WHERE id = ${folderId}::uuid
      UNION
      SELECT f.id, f.parent_id FROM folders f JOIN chain c ON f.id = c.parent_id
    )
    UPDATE folders SET size = size + ${bytes} WHERE id IN (SELECT id FROM chain)`;
}
