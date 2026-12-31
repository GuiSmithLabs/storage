import { request } from "@/clients/http-client/http-client";

interface Page<T> {
  data: T[];
  meta: { nextPage: number | null };
}

// Mesmo limite de MAX_PAGE_SIZE do backend (pagination.dto.ts)
const MAX_PAGE_SIZE = 100;

// As listagens da API só paginam (sem filtros): carrega todas as páginas para que ordenação
// e filtros da tabela funcionem sobre o conjunto completo, não só sobre a página visível.
export async function fetchAllPages<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  // O caminho pode já trazer filtros (ex.: ?projectId=...)
  const separator = path.includes("?") ? "&" : "?";
  let page: number | null = 1;
  while (page !== null) {
    const result: Page<T> = await request<Page<T>>(
      `${path}${separator}page=${page}&size=${MAX_PAGE_SIZE}`,
    );
    items.push(...result.data);
    const next = result.meta.nextPage;
    // Defesa contra uma resposta malformada que nunca encerraria o laço
    page = next !== null && next > page ? next : null;
  }
  return items;
}
