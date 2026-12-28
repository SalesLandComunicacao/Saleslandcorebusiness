const fmt = (d: string, op: Intl.DateTimeFormatOptions) => new Date(`${d}T12:00:00Z`).toLocaleDateString('pt-BR', { ...op, timeZone: 'UTC' });

/** "28 de dezembro de 2026" a partir de AAAA-MM-DD */
export const dataBr = (d: string) => fmt(d, { day: 'numeric', month: 'long', year: 'numeric' });
/** "dezembro de 2026" */
export const mesAno = (d: string) => fmt(d, { month: 'long', year: 'numeric' });
