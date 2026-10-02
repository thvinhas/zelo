import { signIn } from "@/auth";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reauth?: string }> }) {
  const { reauth } = await searchParams;
  return (
    <div className="mx-auto mt-16 max-w-sm space-y-6 text-center">
      <div>
        <h1 className="text-3xl font-semibold">Zelo</h1>
        <p className="mt-2 text-stone-500">Suas manutenções em dia, direto no Google Agenda.</p>
      </div>
      {reauth && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          Sua conexão com o Google expirou. Entre de novo para sincronizar.
        </p>
      )}
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/" });
        }}
      >
        <button className="w-full rounded-md bg-stone-900 px-4 py-2.5 font-medium text-white">Entrar com Google</button>
      </form>
    </div>
  );
}
