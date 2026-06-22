import { Sparkles } from 'lucide-react';

const EXAMPLES = [
  'Show headcount by department as pie chart',
  'Show employees by location',
  'Average salary by department',
];

export default function NaturalLanguagePanel({ value, onChange, onGenerate, loading, result }) {
  return (
    <div className="glass-panel rounded-3xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Bonus</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-white">Natural Language Visualization Generator</h3>
          <p className="mt-2 text-sm text-slate-300">
            Describe the visualization in plain language. The dashboard will infer the chart configuration and reuse the same engine.
          </p>
        </div>

        <div className="rounded-2xl bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200">
          Local heuristic AI
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
          placeholder="Example: Show headcount by department as pie chart"
        />

        <div className="flex flex-wrap gap-2 text-xs text-slate-400">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => onChange(example)}
              className="rounded-full border border-white/10 px-3 py-1.5 transition hover:border-emerald-400/40 hover:text-white"
            >
              {example}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <Sparkles className="h-4 w-4" />
          {loading ? 'Interpreting...' : 'Generate Visualization'}
        </button>

        {result ? (
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-50">
            <p className="font-semibold">Suggested configuration</p>
            <p className="mt-1 text-emerald-100/90">{result}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}