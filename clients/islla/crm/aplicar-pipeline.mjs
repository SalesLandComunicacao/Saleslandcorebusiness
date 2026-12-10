// Uso: node --env-file=.env aplicar-pipeline.mjs <nome do pipeline> '<json: [[nomeAntigo|null, nomeNovo], ...]>'
import fs from "node:fs";
const B = "https://services.leadconnectorhq.com";
const H = { Authorization: `Bearer ${process.env.GHL_TOKEN}`, Version: "v3", Accept: "application/json", "Content-Type": "application/json" };
const [nome, mapaJson] = process.argv.slice(2);
const mapa = JSON.parse(mapaJson);
const lista = await (await fetch(`${B}/opportunities/pipelines?locationId=${process.env.GHL_LOCATION_ID}`, { headers: H })).json();
const p = lista.pipelines.find((x) => x.name === nome);
if (!p) throw new Error("pipeline não encontrado: " + nome);
const usados = new Set();
const stages = mapa.map(([antigo, novo], i) => {
  const atual = antigo && p.stages.find((s) => s.name === antigo);
  if (antigo && !atual) throw new Error("etapa não encontrada: " + antigo);
  if (atual) usados.add(atual.id);
  return { ...(atual ? { id: atual.id } : {}), name: novo, position: i, showInFunnel: atual?.showInFunnel ?? true, showInPieChart: atual?.showInPieChart ?? true };
});
const sobrando = p.stages.filter((s) => !usados.has(s.id));
if (sobrando.length) throw new Error("etapas existentes ficariam de fora (seriam apagadas): " + sobrando.map((s) => s.name).join(", "));
const r = await fetch(`${B}/opportunities/pipelines/${p.id}`, { method: "PUT", headers: H, body: JSON.stringify({ stages }) });
const corpo = await r.json();
console.log("HTTP", r.status);
if (!r.ok) { console.log(JSON.stringify(corpo).slice(0, 600)); process.exit(1); }
const depois = (corpo.pipeline ?? corpo).stages.sort((a, b) => a.position - b.position);
for (const s of depois) { const antes = p.stages.find((x) => x.id === s.id); console.log(` ${s.position} ${s.name}  ${antes ? `(id mantido; era "${antes.name}")` : "(nova)"}`); }
