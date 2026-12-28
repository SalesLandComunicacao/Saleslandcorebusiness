import { exigirSessao } from '@/lib/auth/guard';
import { Topo } from '@/components/painel/Topo';

export default async function Protegido({ children }: { children: React.ReactNode }) {
  const s = await exigirSessao();
  return (
    <>
      <Topo usuario={s.u} />
      <main className="container-x py-8">{children}</main>
    </>
  );
}
