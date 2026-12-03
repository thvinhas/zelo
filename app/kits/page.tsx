import Link from "next/link";
import { KITS } from "@/lib/kits";
import { requireUserId } from "@/lib/session";

export default async function KitsPage() {
  await requireUserId();
  return (
    <div className="space-y-6">
      <div>
        <Link href="/nova" className="text-sm text-stone-500">← Voltar</Link>
        <h1 className="mt-2 text-xl font-semibold">Kits prontos</h1>
        <p className="text-sm text-stone-500">Cadastra várias manutenções de uma vez, já agrupadas numa categoria.</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {KITS.map((k) => (
          <li key={k.slug}>
            <Link href={`/kits/${k.slug}`} className="block rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400">
              <p className="text-lg font-medium">
                {k.emoji} {k.title}
              </p>
              <p className="text-sm text-stone-500">{k.description}</p>
              <p className="mt-2 text-xs text-stone-400">{k.items.length} manutenções pra escolher</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
