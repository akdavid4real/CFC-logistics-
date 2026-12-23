/** Plain GET form, so tracking works even before (or without) JavaScript. */
export function TrackForm({ id, className = "", defaultValue }: { id: string; className?: string; defaultValue?: string }) {
  return (
    <form action="/track" method="get" className={`bg-white p-2 text-slate-900 shadow-2xl shadow-brand-950/40 ${className}`}>
      <div className="flex items-stretch gap-2">
        <div className="min-w-0 flex-1 px-3 py-1.5">
          <label htmlFor={id} className="block text-sm font-medium text-slate-600">
            Track your shipment
          </label>
          <input
            id={id}
            name="id"
            required
            defaultValue={defaultValue}
            placeholder="CFC-7K3M9QXD"
            autoComplete="off"
            className="w-full bg-transparent text-lg font-semibold uppercase text-brand-900 outline-none placeholder:font-normal placeholder:text-slate-500"
          />
        </div>
        <button type="submit" className="btn btn-blue shrink-0">
          Track
        </button>
      </div>
    </form>
  );
}
