import { requireStaff } from "@/lib/auth/dal";
import { ShipmentForm } from "./shipment-form";

export default async function NewShipmentPage() {
  await requireStaff();
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-brand-900 dark:text-white">New shipment</h1>
      <ShipmentForm />
    </div>
  );
}
