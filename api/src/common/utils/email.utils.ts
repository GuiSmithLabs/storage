// E-mail é guardado e comparado em minúsculas
export const lowercaseEmail = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim().toLowerCase() : value;
