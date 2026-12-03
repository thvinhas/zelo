import Link from "next/link";
import { notFound } from "next/navigation";
import { updateMaintenanceAction } from "@/app/actions";
import { MaintenanceForm } from "@/components/MaintenanceForm";
import { maintenanceToValues } from "@/lib/form-values";
import { getMaintenance, listCategories } from "@/lib/db/queries";
import { requireUserId } from "@/lib/session";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await requireUserId();
  const m = await getMaintenance(userId, id);
  if (!m) notFound();
  const categories = await listCategories(userId);
  const current = categories.find((c) => c.id === m.categoryId)?.name ?? null;

  return (
    <div className="space-y-4">
      <Link href={`/m/${m.id}`} className="text-sm text-stone-500">← Voltar</Link>
      <h1 className="text-xl font-semibold">Editar manutenção</h1>
      <MaintenanceForm
        action={updateMaintenanceAction.bind(null, m.id)}
        initial={maintenanceToValues(m, current)}
        submitLabel="Salvar"
        categories={categories.map((c) => c.name)}
      />
    </div>
  );
}
