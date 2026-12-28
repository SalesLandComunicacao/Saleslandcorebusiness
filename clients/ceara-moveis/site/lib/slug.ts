export function slugify(texto: string): string {
  const s = texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || 'movel';
}

/** Slug livre para um nome novo: acrescenta -2, -3… se já existir. */
export function slugUnico(nome: string, usados: Set<string>): string {
  const base = slugify(nome);
  if (!usados.has(base)) return base;
  let n = 2;
  while (usados.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}
