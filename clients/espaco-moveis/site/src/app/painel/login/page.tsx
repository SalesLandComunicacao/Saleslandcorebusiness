import { redirect } from "next/navigation";
import { sessao } from "@/lib/auth/guard";
import { FormLogin } from "@/components/painel/FormLogin";
import Logo from "@/components/Logo";

export default async function Login() {
  if (await sessao()) redirect("/painel");
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-5">
      <div className="rounded-2xl border border-cinza-claro bg-white p-7 shadow-sm">
        <Logo />
        <h1 className="mt-5 text-xl font-extrabold">Painel da loja</h1>
        <p className="mt-1 text-sm text-cinza">Entre para editar os móveis do site.</p>
        <FormLogin />
      </div>
    </main>
  );
}
