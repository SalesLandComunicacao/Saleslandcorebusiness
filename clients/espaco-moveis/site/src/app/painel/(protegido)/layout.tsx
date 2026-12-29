import { exigirSessao } from "@/lib/auth/guard";
import { Topo } from "@/components/painel/Topo";

export default async function Protegido({ children }: { children: React.ReactNode }) {
  const s = await exigirSessao();
  return (
    <>
      <Topo usuario={s.u} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </>
  );
}
