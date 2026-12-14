// Uso: node --env-file=.env criar-usuarios.mjs
// Cria a Dra. Islla (admin) e a Madu (usuário, sem financeiro) na subconta. As senhas iniciais
// saem de GHL_SENHA_DRA e GHL_SENHA_MADU (no .env, fora do git); cada uma redefine a sua pelo
// "Esqueci minha senha".
const B = "https://services.leadconnectorhq.com", L = process.env.GHL_LOCATION_ID;
const H = { Authorization: `Bearer ${process.env.GHL_TOKEN}`, Version: "2021-07-28", Accept: "application/json", "Content-Type": "application/json" };
const COMPANY = "qOvNOJLbGfDV4lzBQjSB";
const semFinanceiro = { paymentsEnabled: false, invoiceEnabled: false, recordPaymentEnabled: false, refundsEnabled: false, cancelSubscriptionEnabled: false, settingsEnabled: false, exportPaymentsEnabled: false, workflowsEnabled: false, campaignsEnabled: false, bulkRequestsEnabled: false, reportingEnabled: false, attributionsReportingEnabled: false, agentReportingEnabled: false, adwordsReportingEnabled: false, facebookAdsReportingEnabled: false };
const USUARIOS = [
  { firstName: "Islla", lastName: "Paiva", email: process.env.GHL_EMAIL_DRA, password: process.env.GHL_SENHA_DRA, role: "admin", permissions: {} },
  { firstName: "Maria Eduarda", lastName: "Moura", email: process.env.GHL_EMAIL_MADU, password: process.env.GHL_SENHA_MADU, role: "user", permissions: semFinanceiro },
];
for (const u of USUARIOS) {
  if (!u.email || !u.password) { console.log("faltam e-mail ou senha no .env para", u.firstName); continue; }
  const r = await fetch(`${B}/users/`, { method: "POST", headers: H, body: JSON.stringify({ companyId: COMPANY, type: "account", locationIds: [L], ...u }) });
  const j = await r.json().catch(() => ({}));
  console.log(u.firstName, r.status, r.ok ? `id ${j.id}` : JSON.stringify(j).slice(0, 300));
}
