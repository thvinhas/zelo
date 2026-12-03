import Link from "next/link";
import { notFound } from "next/navigation";
import { createKitAction } from "@/app/actions";
import { listCategories } from "@/lib/db/queries";
import { getKit } from "@/lib/kits";
import { requireUserId } from "@/lib/session";
import { KitForm } from "./KitForm";

export default async function KitPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const userId = await requireUserId();
  const kit = getKit(slug);
  if (!kit) notFound();
  const categories = (await listCategories(userId)).map((c) => c.name);

  return (
    <div className="space-y-4">
      <Link href="/kits" className="text-sm text-stone-500">← Kits</Link>
      <h1 className="text-xl font-semibold">
        {kit.emoji} Kit {kit.title}
      </h1>
      <p className="text-sm text-stone-500">
        Marque o que vale pra você. As de <strong>data fixa</strong> precisam da data do próximo vencimento; nas outras, a
        última vez é opcional. Dá pra ajustar tudo depois em cada manutenção.
      </p>
      <KitForm action={createKitAction.bind(null, kit.slug)} kit={kit} categories={categories} />
    </div>
  );
}
