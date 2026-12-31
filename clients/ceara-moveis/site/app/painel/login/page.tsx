import { redirect } from 'next/navigation';
import Image from 'next/image';
import { sessao } from '@/lib/auth/guard';
import { FormLogin } from '@/components/painel/FormLogin';

export default async function Login() {
  if (await sessao()) redirect('/painel');
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-5">
      <div className="rounded-2xl border border-line bg-white p-7 shadow-sm">
        <Image src="/img/logo.svg" alt="Ceará Móveis" width={184} height={40} priority unoptimized />
        <h1 className="mt-5 text-xl font-extrabold tracking-tight">Painel da loja</h1>
        <p className="mt-1 text-sm text-muted">Entre para editar os móveis do site.</p>
        <FormLogin />
      </div>
    </main>
  );
}
