import Link from "next/link";
import { listCategories } from "@/lib/db/queries";
import { requireUserId } from "@/lib/session";
import { NovaClient } from "./NovaClient";

export default async function NovaPage() {
  const userId = await requireUserId();
  const categories = (await listCategories(userId)).map((c) => c.name);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Nova manutenção</h1>
      <p className="text-sm text-stone-500">
        Vai cadastrar o carro ou a casa inteira?{" "}
        <Link href="/kits" className="font-medium text-emerald-700 underline">
          Use um kit pronto
        </Link>
        .
      </p>
      <NovaClient categories={categories} />
    </div>
  );
}
