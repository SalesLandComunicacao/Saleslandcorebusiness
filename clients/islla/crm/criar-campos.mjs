// Uso: node --env-file=.env criar-campos.mjs [--so-primeiro]
const B = "https://services.leadconnectorhq.com", L = process.env.GHL_LOCATION_ID;
const H = { Authorization: `Bearer ${process.env.GHL_TOKEN}`, Version: "2021-07-28", Accept: "application/json", "Content-Type": "application/json" };
const c = (name, dataType, options) => ({ name, dataType, model: "contact", ...(options ? { options } : {}) });
const o = (name, dataType, options) => ({ name, dataType, model: "opportunity", ...(options ? { options } : {}) });
const CAMPOS = [
  c("Tipo de contato", "SINGLE_OPTIONS", ["Paciente", "Aluna", "Paciente modelo"]),
  c("Idade", "NUMERICAL"),
  c("Origem", "SINGLE_OPTIONS", ["Instagram Dra. Islla", "Instagram The Clinic", "WhatsApp", "Link da bio", "Indicação de paciente", "Paciente antigo", "Campanhas / anúncios", "Google", "Indicação de alunas / profissionais", "Cursos, mentorias e eventos"]),
  c("Canal", "SINGLE_OPTIONS", ["Pago", "Orgânico"]),
  c("Campanha / anúncio", "TEXT"),
  c("Queixa principal", "TEXT"),
  c("Primeira vez?", "SINGLE_OPTIONS", ["Sim", "Não"]),
  c("Procedimento ou curso de interesse", "TEXT"),
  c("Observações de saúde", "LARGE_TEXT"),
  o("Procedimento fechado", "TEXT"),
  o("Data do procedimento", "DATE"),
  o("Consulta paga (R$ 250)", "SINGLE_OPTIONS", ["Sim", "Não", "Abatida no procedimento"]),
  o("Motivo de perda", "SINGLE_OPTIONS", ["Preço / orçamento alto", "Indeciso / adiou o procedimento", "Sem retorno", "Indisponibilidade de agenda", "Escolheu outro profissional", "Outros"]),
];
const get = async (model) => (await (await fetch(`${B}/locations/${L}/customFields?model=${model}`, { headers: H })).json()).customFields ?? [];
const existentes = new Set([...(await get("contact")), ...(await get("opportunity"))].map((f) => `${f.model}:${f.name}`));
const fila = process.argv.includes("--so-primeiro") ? CAMPOS.slice(0, 1) : CAMPOS;
for (const campo of fila) {
  if (existentes.has(`${campo.model}:${campo.name}`)) { console.log("já existe:", campo.model, campo.name); continue; }
  const r = await fetch(`${B}/locations/${L}/customFields`, { method: "POST", headers: H, body: JSON.stringify(campo) });
  const j = await r.json(); const f = j.customField ?? j;
  console.log(r.status, campo.model, "|", campo.name, "|", r.ok ? `${f.dataType} ${f.fieldKey} [${(f.picklistOptions ?? []).join("; ")}]` : JSON.stringify(j).slice(0, 300));
}
