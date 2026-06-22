import { BarChart3, Brain, Database, FileDown, LayoutDashboard, SlidersHorizontal } from 'lucide-react';

const navItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Data', icon: Database },
  { label: 'Chart Builder', icon: SlidersHorizontal },
  { label: 'NLP Assistant', icon: Brain },
  { label: 'Exports', icon: FileDown },
];

export default function Sidebar({ activeObject, recordCount, source }) {
  return (
    <aside className="glass-panel sticky top-4 flex h-fit flex-col gap-6 rounded-3xl p-5 lg:w-72">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-400 to-emerald-700 text-slate-950 shadow-lg shadow-emerald-500/20">
          <BarChart3 className="h-6 w-6" />
        </div>
        <div>
          <p className="font-display text-lg font-bold tracking-wide">HR Analytics</p>
          <p className="text-xs text-slate-400">SAP SuccessFactors OData</p>
        </div>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              className="flex w-full items-center gap-3 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-left text-sm font-medium text-slate-200 transition hover:border-white/10 hover:bg-white/10"
            >
              <Icon className="h-4 w-4 text-accent-300" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="rounded-3xl bg-slate-950/70 p-4 ring-1 ring-white/5">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Active Object</p>
        <p className="mt-2 font-display text-xl font-bold text-white">{activeObject}</p>
        <p className="mt-3 text-sm text-slate-300">{recordCount} records ready for analysis</p>
        <p className="mt-1 text-xs text-slate-500">Source: {source}</p>
      </div>
    </aside>
  );
}