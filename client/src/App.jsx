import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import Sidebar from './components/Sidebar';
import ObjectSelector from './components/ObjectSelector';
import MetricCard from './components/MetricCard';
import NaturalLanguagePanel from './components/NaturalLanguagePanel';
import ChartBuilder from './components/ChartBuilder';
import ChartPanel from './components/ChartPanel';
import DataTable from './components/DataTable';
import { fetchDashboardData, fetchEntities, interpretVisualizationFromPrompt } from './api/dashboardApi';
import {
  aggregateRecords,
  buildColumnFilters,
  filterRecords,
  formatNumber,
  getChartTitle,
  getFieldOptions,
  paginateRecords,
  resolveChartType,
  suggestChartType,
} from './lib/analytics';
import { exportDashboardPdf } from './lib/pdfExport';

const DEFAULT_CONFIG = {
  groupByField: '',
  aggregation: 'Count',
  numericField: '',
  chartType: 'Auto',
};

export default function App() {
  const [entities, setEntities] = useState([]);
  const [objectName, setObjectName] = useState('');
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [fields, setFields] = useState([]);
  const [source, setSource] = useState('mock');
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [columnFilters, setColumnFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [visualizationPrompt, setVisualizationPrompt] = useState('Show count by department');
  const [nlpMessage, setNlpMessage] = useState('');
  const [insightLoading, setInsightLoading] = useState(false);
  const [chartConfig, setChartConfig] = useState(DEFAULT_CONFIG);

  const chartExportRef = useRef(null);

  useEffect(() => {
    async function loadEntities() {
      setLoading(true);
      setError('');
      try {
        const payload = await fetchEntities();
        const list = payload.entities || [];
        setEntities(list);
        if (list.length > 0) {
          setObjectName(list[0].name);
        } else {
          setError('No accessible SuccessFactors OData entities found.');
        }
      } catch (err) {
        setError(err.message || 'Failed to fetch available entities');
      } finally {
        setLoading(false);
      }
    }
    loadEntities();
  }, []);

  useEffect(() => {
    if (objectName) {
      handleFetchData();
    }
  }, [objectName]);

  useEffect(() => {
    if (fields.length > 0 && !Object.keys(columnFilters).length) {
      setColumnFilters(buildColumnFilters(fields));
    }
  }, [fields, columnFilters]);

  useEffect(() => {
    if (fields.length === 0) {
      return;
    }

    const stringField = fields.find((field) => field.type === 'string');
    const numericField = fields.find((field) => field.type === 'number' || field.type === 'numeric');

    setChartConfig((current) => ({
      groupByField: current.groupByField || stringField?.name || fields[0]?.name || '',
      aggregation: current.aggregation || 'Count',
      numericField: current.numericField || numericField?.name || '',
      chartType: current.chartType || 'Auto',
    }));
  }, [fields]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, columnFilters, rowsPerPage]);

  const normalizedFields = useMemo(() => getFieldOptions(fields), [fields]);

  const filteredRecords = useMemo(
    () => filterRecords(records, searchQuery, columnFilters),
    [records, searchQuery, columnFilters],
  );

  const totalPages = Math.max(Math.ceil(filteredRecords.length / rowsPerPage), 1);

  const currentRecords = useMemo(
    () => paginateRecords(filteredRecords, currentPage, rowsPerPage),
    [filteredRecords, currentPage, rowsPerPage],
  );

  const summaryData = useMemo(
    () => aggregateRecords(filteredRecords, chartConfig),
    [filteredRecords, chartConfig],
  );

  const chartType = resolveChartType(chartConfig.chartType, summaryData);
  const suggestion = useMemo(() => suggestChartType(summaryData), [summaryData]);
  const chartTitle = getChartTitle(chartConfig);
  const chartNote = `Unique categories: ${summaryData.length}. Auto mode suggests ${suggestion} chart.`;

  const metrics = useMemo(() => {
    const uniqueGroups = new Set(filteredRecords.map((record) => record[chartConfig.groupByField]).filter(Boolean));

    return [
      { label: 'Records', value: formatNumber(filteredRecords.length), hint: 'Filtered rows available for analysis' },
      { label: 'Groups', value: formatNumber(uniqueGroups.size), hint: 'Unique categories in the selected group by field' },
      { label: 'Chart Mode', value: chartType, hint: 'Resolved visualization type' },
    ];
  }, [filteredRecords, chartConfig.groupByField, chartType]);

  async function handleFetchData() {
    if (!objectName) return;
    setLoading(true);
    setError('');

    try {
      const payload = await fetchDashboardData(objectName);
      setRecords(payload.records || []);
      setFields(payload.fields || []);
      setSource(payload.source || 'mock');
      setColumnFilters(buildColumnFilters(payload.fields || []));
      
      const stringField = payload.fields?.find((field) => field.type === 'string');
      const numericField = payload.fields?.find((field) => field.type === 'number' || field.type === 'numeric');

      setChartConfig({
        groupByField: stringField?.name || payload.fields?.[0]?.name || '',
        aggregation: 'Count',
        numericField: numericField?.name || '',
        chartType: 'Auto',
      });
      setCurrentPage(1);
    } catch (fetchError) {
      setError(fetchError.message || 'Unable to fetch data');
    } finally {
      setLoading(false);
    }
  }

  function handleChartChange(patch) {
    setChartConfig((current) => {
      const next = { ...current, ...patch };
      if (next.aggregation === 'Count') {
        next.numericField = '';
      }
      return next;
    });
  }

  async function handleGenerateVisualization() {
    if (!records.length) {
      setNlpMessage('Fetch data first so the generator can infer fields from the active dataset.');
      return;
    }

    setInsightLoading(true);
    setNlpMessage('');

    try {
      const payload = await interpretVisualizationFromPrompt(visualizationPrompt, records);
      const insight = payload.insight || {};
      setChartConfig((current) => ({
        ...current,
        groupByField: insight.groupByField || current.groupByField,
        aggregation: insight.aggregation || current.aggregation,
        numericField: insight.numericField || current.numericField,
        chartType: insight.chartType || current.chartType,
      }));
      setNlpMessage(`Applied ${insight.aggregation || 'Count'} by ${insight.groupByField || 'field'} (${insight.chartType || 'Auto'} mode).`);
    } catch (interpretError) {
      setNlpMessage(interpretError.message || 'Unable to interpret visualization request');
    } finally {
      setInsightLoading(false);
    }
  }

  async function handleExportPdf() {
    if (!records.length || !fields.length) {
      setError('Fetch data before exporting the dashboard.');
      return;
    }

    await exportDashboardPdf({
      title: `HR Analytics Dashboard - ${objectName}`,
      chartElement: chartExportRef.current,
      summaryData,
      records: filteredRecords,
      fields: normalizedFields,
      filename: `hr-analytics-dashboard-${objectName.toLowerCase()}.pdf`,
    });
  }

  return (
    <div className="min-h-screen px-4 py-4 lg:px-6 lg:py-6">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 lg:flex-row">
        <Sidebar activeObject={objectName} recordCount={records.length} source={source} />

        <main className="flex-1 space-y-6">
          <section className="glass-panel rounded-3xl border-white/10 bg-dashboard-radial p-5 shadow-glow">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
              <div className="max-w-3xl">
                <p className="text-xs uppercase tracking-[0.35em] text-emerald-200/70">HR Analytics Dashboard</p>
                <h1 className="mt-3 font-display text-4xl font-bold text-white md:text-5xl">
                  SAP SuccessFactors data, shaped for workforce insights.
                </h1>
                <p className="mt-4 text-sm leading-7 text-slate-300 md:text-base">
                  Fetch OData records dynamically from SuccessFactors, filter data points, build real-time visual reports,
                  and export print-ready PDF dashboards.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:w-[440px] xl:grid-cols-2">
                <MetricCard {...metrics[0]} />
                <MetricCard {...metrics[1]} />
                <div className="glass-panel rounded-3xl p-5 sm:col-span-2">
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <ShieldCheck className="h-5 w-5 text-emerald-300" />
                    Secure API-backed fetch with mock-data fallback
                  </div>
                  <p className="mt-3 text-xs uppercase tracking-[0.28em] text-slate-500">Resolved chart mode</p>
                  <p className="mt-2 font-display text-3xl font-bold text-white">{metrics[2].value}</p>
                  <p className="mt-2 text-sm text-slate-300">{metrics[2].hint}</p>
                </div>
              </div>
            </div>
          </section>

          <ObjectSelector
            objectName={objectName}
            entities={entities}
            onChange={setObjectName}
            onFetch={handleFetchData}
            loading={loading}
          />

          {error ? (
            <div className="glass-panel rounded-3xl border border-rose-400/20 bg-rose-400/10 px-5 py-4 text-rose-100">
              {error}
            </div>
          ) : null}

          <section className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
            <ChartBuilder
              fields={normalizedFields}
              config={chartConfig}
              onChange={handleChartChange}
              suggestion={suggestion}
              chartDescription={chartNote}
            />

            <NaturalLanguagePanel
              value={visualizationPrompt}
              onChange={setVisualizationPrompt}
              onGenerate={handleGenerateVisualization}
              loading={insightLoading}
              result={nlpMessage}
            />
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <ChartPanel
              title={chartTitle}
              summaryData={summaryData}
              chartType={chartType}
              note={chartNote}
              exportRef={chartExportRef}
            />

            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <MetricCard label="Summary Buckets" value={formatNumber(summaryData.length)} hint="Grouped categories generated from the selected field" />
                <MetricCard label="Resolved Type" value={chartType} hint="Auto selection can be overridden from the builder" />
              </div>

              <div className="glass-panel rounded-3xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Step 7</p>
                    <h3 className="mt-2 font-display text-2xl font-bold text-white">Export</h3>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-95"
                  >
                    <Download className="h-4 w-4" />
                    Export PDF
                  </button>
                </div>

                <p className="mt-4 text-sm leading-7 text-slate-300">
                  The PDF contains the rendered chart, the aggregated summary table, and the current filtered dataset for audit-friendly sharing.
                </p>

                <button
                  type="button"
                  onClick={handleFetchData}
                  className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                  Refresh data
                </button>
              </div>
            </div>
          </section>

          <DataTable
            records={currentRecords}
            fields={normalizedFields}
            totalRecords={filteredRecords.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            columnFilters={columnFilters}
            onColumnFilterChange={(fieldName, value) =>
              setColumnFilters((current) => ({
                ...current,
                [fieldName]: value,
              }))
            }
            currentPage={currentPage}
            totalPages={totalPages}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={setRowsPerPage}
            onPageChange={(page) => setCurrentPage(Math.min(Math.max(page, 1), totalPages))}
          />
        </main>
      </div>

      {loading ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm">
          <div className="glass-panel flex items-center gap-3 rounded-2xl px-5 py-4 text-slate-100">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-300" />
            Loading SAP data...
          </div>
        </div>
      ) : null}
    </div>
  );
}