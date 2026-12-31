import type { AuditLog } from "@/clients/audit-client/audit-client";

export interface ChangeLine {
  field: string;
  from: string;
  to: string;
}

const show = (value: unknown) => (value === null || value === undefined ? "-" : String(value));

// Valores booleanos e idiomas têm texto próprio; `translate` devolve o valor quando não há chave
export const toChangeLines = (
  changes: AuditLog["changes"],
  translate: (value: string) => string = (value) => value,
): ChangeLine[] =>
  Object.entries(changes ?? {}).map(([field, { from, to }]) => ({
    field,
    from: translate(show(from)),
    to: translate(show(to)),
  }));
