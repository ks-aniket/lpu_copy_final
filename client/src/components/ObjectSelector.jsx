import { DatabaseZap } from 'lucide-react';

export default function ObjectSelector({ objectName, entities = [], onChange, onFetch, loading }) {
  return (
    <div className="glass-panel rounded-3xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Step 1</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-white">Connect to SAP SuccessFactors</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Select the object to inspect and fetch live data through the Express API. Mock data is available for local testing.
          </p>
        </div>

        <div className="hidden rounded-2xl bg-emerald-500/10 px-4 py-3 text-right text-xs text-emerald-200 md:block">
          <p className="font-semibold">Secure Basic Auth</p>
          <p>OData via backend proxy</p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center">
        <label className="flex-1">
          <span className="mb-2 block text-sm font-medium text-slate-300">Object</span>
          <select
            value={objectName}
            onChange={(event) => onChange(event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-emerald-400"
          >
            {entities.map((entity) => (
              <option key={entity.name} value={entity.name}>
                {entity.label || entity.name}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-slate-500">Choose a common SAP SuccessFactors object from the list.</p>
        </label>

        <button
          type="button"
          onClick={onFetch}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-3 font-semibold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <DatabaseZap className="h-4 w-4" />
          {loading ? 'Fetching...' : 'Fetch Data'}
        </button>
      </div>
    </div>
  );
}