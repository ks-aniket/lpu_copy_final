import {
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatNumber } from '../lib/analytics';

const CHART_COLORS = ['#34d399', '#60a5fa', '#f59e0b', '#fb7185', '#a78bfa', '#22c55e', '#38bdf8', '#f97316'];

function chartTooltipFormatter(value) {
  return formatNumber(value);
}

export default function ChartPanel({ title, summaryData, chartType, note, exportRef }) {
  return (
    <div className="glass-panel rounded-3xl p-5">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Step 6</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-white">Interactive Visualization</h3>
          <p className="mt-2 text-sm text-slate-300">{title}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">
          <span className="text-slate-500">Chart mode:</span> <span className="font-semibold text-white">{chartType}</span>
          <p className="mt-1 text-xs text-slate-400">{note}</p>
        </div>
      </div>

      <div ref={exportRef} className="mt-5 h-[360px] w-full" data-chart-export>
        {summaryData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'Pie' ? (
              <PieChart>
                <Tooltip formatter={chartTooltipFormatter} />
                <Legend />
                <Pie
                  data={summaryData}
                  dataKey="value"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                >
                  {summaryData.map((entry, index) => (
                    <Cell key={entry.category} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            ) : (
              <BarChart data={summaryData} margin={{ top: 8, right: 20, bottom: 16, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                <XAxis dataKey="category" stroke="#cbd5e1" tick={{ fill: '#cbd5e1', fontSize: 12 }} />
                <YAxis stroke="#cbd5e1" tickFormatter={formatNumber} tick={{ fill: '#cbd5e1', fontSize: 12 }} />
                <Tooltip formatter={chartTooltipFormatter} />
                <Legend />
                <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                  {summaryData.map((entry, index) => (
                    <Cell key={entry.category} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-3xl border border-dashed border-white/10 bg-slate-950/60 text-sm text-slate-400">
            Fetch data and choose a valid chart configuration to render the visualization.
          </div>
        )}
      </div>
    </div>
  );
}