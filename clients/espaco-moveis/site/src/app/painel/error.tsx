"use client";

/** Falha inesperada no painel (banco fora do ar, por exemplo): avisa e deixa tentar de novo, sem a tela genérica de erro. */
export default function ErroPainel() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 text-center">
      <h1 className="text-xl font-extrabold">Não foi possível concluir agora</h1>
      <p className="mt-2 text-sm text-cinza">O painel não conseguiu falar com o banco de dados. Nada foi perdido no site. Tente de novo em instantes.</p>
      <div className="mt-5 flex justify-center gap-3">
        {/* Recarrega a página: só limpar o erro reexibiria o mesmo conteúdo, sem consultar o servidor de novo. */}
        <button type="button" onClick={() => window.location.reload()} className="painel-btn">Tentar de novo</button>
        <a href="/painel" className="painel-btn-claro">Voltar para a lista</a>
      </div>
    </main>
  );
}
