import Link from "next/link";
import CtaWhats from "@/components/CtaWhats";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-24 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-laranja">Página não encontrada</p>
      <h1 className="mt-2 text-3xl font-extrabold">Esse móvel não está mais aqui</h1>
      <p className="mt-3 text-grafite">O catálogo muda toda semana. Veja o que está disponível agora ou pergunte direto no WhatsApp.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/produtos" className="rounded-full bg-preto px-6 py-3.5 text-sm font-bold text-white">Ver catálogo</Link>
        <CtaWhats pulsar={false} />
      </div>
    </main>
  );
}
