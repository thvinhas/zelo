import Link from "next/link";
import { notFound } from "next/navigation";
import { markDoneAction } from "@/app/actions";
import { getMaintenance } from "@/lib/db/queries";
import { appTimeZone } from "@/lib/env";
import { todayISO } from "@/lib/schedule";
import { requireUserId } from "@/lib/session";
import { DoneForm } from "./DoneForm";

export default async function DonePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await requireUserId();
  const m = await getMaintenance(userId, id);
  if (!m) notFound();

  return (
    <div className="space-y-4">
      <Link href={`/m/${m.id}`} className="text-sm text-stone-500">← Voltar</Link>
      <h1 className="text-xl font-semibold">Feito: {m.name}</h1>
      <DoneForm
        action={markDoneAction.bind(null, m.id)}
        today={todayISO(appTimeZone())}
        defaultProvider={m.providerName}
        defaultCost={m.estimatedCost}
      />
    </div>
  );
}
