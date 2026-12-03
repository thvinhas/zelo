import Link from "next/link";
import { deleteCategoryAction, renameCategoryAction } from "@/app/actions";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { listCategories, listMaintenances } from "@/lib/db/queries";
import { formatDateBR } from "@/lib/format";
import { requireUserId } from "@/lib/session";
import { RenameCategory } from "./RenameCategory";

export default async function CategoriasPage() {
  const userId = await requireUserId();
  const [categories, all] = await Promise.all([listCategories(userId), listMaintenances(userId)]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/" className="text-sm text-stone-500">← Voltar</Link>
        <h1 className="mt-2 text-xl font-semibold">Categorias</h1>
        <p className="text-sm text-stone-500">
          Agrupe suas manutenções, por exemplo &ldquo;Carro&rdquo; com revisão, NCT, motor tax e seguro. Para criar uma
          categoria, digite o nome no campo Categoria ao cadastrar ou editar uma manutenção.
        </p>
      </div>

      {categories.length === 0 ? (
        <p className="rounded-lg border border-dashed border-stone-300 p-6 text-center text-stone-500">
          Nenhuma categoria ainda.
        </p>
      ) : (
        <ul className="space-y-3">
          {categories.map((c) => {
            const items = all.filter((m) => m.categoryId === c.id);
            const next = items.filter((m) => m.active).sort((a, b) => a.nextDueAt.localeCompare(b.nextDueAt))[0];
            return (
              <li key={c.id} className="space-y-3 rounded-lg border border-stone-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/?c=${c.id}`} className="min-w-0">
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="text-sm text-stone-500">
                      {items.length} manutenção(ões)
                      {next && ` · próxima: ${next.name} em ${formatDateBR(next.nextDueAt)}`}
                    </p>
                  </Link>
                  <form action={deleteCategoryAction.bind(null, c.id)}>
                    <ConfirmSubmit
                      message={`Apagar a categoria "${c.name}"? As manutenções dela continuam, só ficam sem categoria.`}
                      className="shrink-0 rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-700"
                    >
                      Apagar
                    </ConfirmSubmit>
                  </form>
                </div>
                <RenameCategory action={renameCategoryAction.bind(null, c.id)} name={c.name} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
