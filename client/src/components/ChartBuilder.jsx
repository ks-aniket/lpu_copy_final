const chartOptions = ['Auto', 'Bar', 'Pie'];

export default function ChartBuilder({ fields, config, onChange, suggestion, chartDescription }) {
  const numericFields = fields.filter((field) => field.type === 'number' || field.type === 'numeric');
  const aggregationOptions = numericFields.length > 0 ? ['Count', 'Sum', 'Average'] : ['Count'];

  return (
    <div className="glass-panel rounded-3xl p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Step 3 - 6</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-white">Chart Builder</h3>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">Choose the aggregation, optional numeric field, and chart type. Auto mode follows the unique category count.</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-200">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Suggested chart</p>
          <p className="mt-1 font-semibold text-white">{suggestion}</p>
          <p className="mt-1 text-xs text-slate-400">{chartDescription}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label>
          <span className="mb-2 block text-sm font-medium text-slate-300">Group By Field</span>
          <select
            value={config.groupByField}
            onChange={(event) => onChange({ groupByField: event.target.value })}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-emerald-400"
          >
            <option value="">Select a field</option>
            {fields.map((field) => (
              <option key={field.name} value={field.name}>
                {field.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-sm font-medium text-slate-300">Aggregation</span>
          <select
            value={config.aggregation}
            onChange={(event) => onChange({ aggregation: event.target.value })}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-emerald-400"
          >
            {aggregationOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-sm font-medium text-slate-300">Numeric Field</span>
          <select
            value={config.numericField}
            onChange={(event) => onChange({ numericField: event.target.value })}
            disabled={config.aggregation === 'Count'}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">{config.aggregation === 'Count' ? 'Not required' : 'Select numeric field'}</option>
            {numericFields.map((field) => (
              <option key={field.name} value={field.name}>
                {field.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-sm font-medium text-slate-300">Chart Type</span>
          <select
            value={config.chartType}
            onChange={(event) => onChange({ chartType: event.target.value })}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-emerald-400"
          >
            {chartOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}