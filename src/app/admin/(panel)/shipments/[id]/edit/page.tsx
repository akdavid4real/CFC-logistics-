import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { updateShipment } from "../../actions";
import { ShipmentForm } from "../../new/shipment-form";

export default async function EditShipmentPage({ params }: PageProps<"/admin/shipments/[id]/edit">) {
  await requireStaff();
  const { id } = await params;
  const shipment = await getDb().getShipment(id);
  if (!shipment) notFound();

  const initial = Object.fromEntries(Object.entries(shipment).map(([k, v]) => [k, v === null ? "" : String(v)]));

  return (
    <div className="max-w-3xl space-y-6">
      <Link href={`/admin/shipments/${id}`} className="text-sm text-brand-600 hover:underline dark:text-brand-300">
        ← Back to {shipment.trackingNumber}
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-brand-900 dark:text-white">Edit {shipment.trackingNumber}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          To change the status, post an update on the shipment page instead.
        </p>
      </div>
      <ShipmentForm save={updateShipment.bind(null, id)} initial={initial} submitLabel="Save changes" />
    </div>
  );
}
