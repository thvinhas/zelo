import { listCategories } from "@/lib/db/queries";
import { requireUserId } from "@/lib/session";
import { NovaClient } from "./NovaClient";

export default async function NovaPage() {
  const userId = await requireUserId();
  const categories = (await listCategories(userId)).map((c) => c.name);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Nova manutenção</h1>
      <NovaClient categories={categories} />
    </div>
  );
}
