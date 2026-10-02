import { requireUserId } from "@/lib/session";
import { NovaClient } from "./NovaClient";

export default async function NovaPage() {
  await requireUserId();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Nova manutenção</h1>
      <NovaClient />
    </div>
  );
}
