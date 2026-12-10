import { cookies } from "next/headers";
import { COOKIE_SESSAO } from "@/lib/servidor/sessao";

export const dynamic = "force-dynamic";

export async function POST() {
  (await cookies()).delete(COOKIE_SESSAO);
  return Response.json({ ok: true });
}
