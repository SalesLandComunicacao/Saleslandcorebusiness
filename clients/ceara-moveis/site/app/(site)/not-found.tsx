import Link from 'next/link';

export default function NaoEncontrada() {
  return (
    <div className="container-x py-24 text-center">
      <p className="eyebrow">Erro 404</p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Página não encontrada</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">O móvel pode ter saído do catálogo. Veja o que a loja tem hoje.</p>
      <Link href="/" className="btn btn-brand mt-7">Ver o catálogo</Link>
    </div>
  );
}
