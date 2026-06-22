import { ChevronLeft, ChevronRight, Filter, Search } from 'lucide-react';
import { formatCellValue } from '../lib/analytics';

export default function DataTable({
  records,
  fields,
  totalRecords,
  searchQuery,
  onSearchChange,
  columnFilters,
  onColumnFilterChange,
  currentPage,
  totalPages,
  rowsPerPage,
  onRowsPerPageChange,
  onPageChange,
}) {
  return (
    <div className="glass-panel rounded-3xl p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Step 2</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-white">Paginated Data Table</h3>
          <p className="mt-2 text-sm text-slate-300">Search and filter across all fields. Pagination keeps the dataset easy to scan.</p>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search records"
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 py-3 pl-10 pr-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-emerald-400 md:w-72"
            />
          </label>

          <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">
            <Filter className="mr-2 inline h-4 w-4 text-emerald-300" />
            {totalRecords} matching records
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10">
        <table className="min-w-full divide-y divide-white/10 text-left text-sm">
          <thead className="bg-slate-950/80 text-slate-200">
            <tr>
              {fields.map((field) => (
                <th key={field.name} className="px-4 py-3 align-top">
                  <div className="font-semibold">{field.label}</div>
                  <input
                    value={columnFilters[field.name] || ''}
                    onChange={(event) => onColumnFilterChange(field.name, event.target.value)}
                    placeholder="Filter"
                    className="mt-2 w-full rounded-xl border border-white/5 bg-white/5 px-3 py-2 text-xs text-slate-100 outline-none placeholder:text-slate-500 focus:border-emerald-400"
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-slate-950/40">
            {records.length > 0 ? (
              records.map((record, index) => (
                <tr key={`${record.id || record.userId || record.positionId || index}`} className="transition hover:bg-white/5">
                  {fields.map((field) => (
                    <td key={field.name} className="px-4 py-3 text-slate-200">
                      {formatCellValue(record[field.name])}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-8 text-center text-slate-400" colSpan={fields.length || 1}>
                  No records match the current search or filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <label className="flex items-center gap-3 text-sm text-slate-300">
          Rows per page
          <select
            value={rowsPerPage}
            onChange={(event) => onRowsPerPageChange(Number(event.target.value))}
            className="rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-slate-100 outline-none focus:border-emerald-400"
          >
            {[5, 10, 15, 20].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>

          <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-2 text-sm text-slate-300">
            Page {currentPage} of {totalPages || 1}
          </div>

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}