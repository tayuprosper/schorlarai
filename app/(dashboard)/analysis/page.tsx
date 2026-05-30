"use client";
import { useState, useRef, useCallback } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import {
  Upload, BarChart3, PieChart, TrendingUp, Table2,
  Sparkles, Download, RefreshCw, FileSpreadsheet,
  CheckCircle, AlertCircle, X, ChevronDown,
} from "lucide-react";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, ArcElement, Title, Tooltip, Legend,
} from "chart.js";
import { Bar, Pie, Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend);

const CHART_OPTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: "#a1a1aa", font: { size: 11 } } } },
  scales: {
    x: { ticks: { color: "#71717a" }, grid: { color: "rgba(255,255,255,0.04)" } },
    y: { ticks: { color: "#71717a" }, grid: { color: "rgba(255,255,255,0.04)" } },
  },
};

const PIE_OPTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: "right" as const, labels: { color: "#a1a1aa", font: { size: 11 } } } },
};

const BRAND = ["#6366f1","#818cf8","#a78bfa","#34d399","#fbbf24","#f87171","#38bdf8","#fb923c"];

type Row = Record<string, string | number>;

function computeStats(data: Row[], col: string) {
  const vals = data.map(r => parseFloat(String(r[col]))).filter(v => !isNaN(v));
  if (!vals.length) return null;
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
  return {
    count: vals.length,
    mean: mean.toFixed(2),
    std: Math.sqrt(variance).toFixed(2),
    min: Math.min(...vals).toFixed(2),
    max: Math.max(...vals).toFixed(2),
  };
}

function valueCounts(data: Row[], col: string) {
  const counts: Record<string, number> = {};
  data.forEach(r => {
    const v = String(r[col] ?? "");
    counts[v] = (counts[v] || 0) + 1;
  });
  return counts;
}

function isNumericCol(data: Row[], col: string) {
  return data.slice(0, 20).every(r => r[col] === "" || !isNaN(parseFloat(String(r[col]))));
}

export default function AnalysisPage() {
  const [mode, setMode] = useState<"auto" | "manual">("auto");
  const [data, setData] = useState<Row[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [dragOver, setDragOver] = useState(false);

  // Manual builder state
  const [chartType, setChartType] = useState<"bar" | "pie" | "line">("bar");
  const [xCol, setXCol] = useState("");
  const [yMetric, setYMetric] = useState<"count" | "mean">("count");
  const [yCol, setYCol] = useState("");
  const [manualChart, setManualChart] = useState<any>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  const parseFile = useCallback((file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "csv") {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: (res) => {
          setData(res.data as Row[]);
          setColumns(res.meta.fields || []);
          setFileName(file.name);
          setXCol(res.meta.fields?.[0] || "");
          setYCol(res.meta.fields?.[1] || "");
        },
      });
    } else if (ext === "xlsx" || ext === "xls") {
      const reader = new FileReader();
      reader.onload = (e) => {
        const wb = XLSX.read(e.target?.result, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(ws) as Row[];
        const cols = json.length ? Object.keys(json[0]) : [];
        setData(json);
        setColumns(cols);
        setFileName(file.name);
        setXCol(cols[0] || "");
        setYCol(cols[1] || "");
      };
      reader.readAsArrayBuffer(file);
    }
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) parseFile(file);
  };

  const buildManualChart = () => {
    if (!xCol || !data.length) return;
    const vc = valueCounts(data, xCol);
    const labels = Object.keys(vc).sort();

    let chartValues: number[];
    if (yMetric === "count") {
      chartValues = labels.map(l => vc[l]);
    } else {
      chartValues = labels.map(label => {
        const subset = data.filter(r => String(r[xCol]) === label);
        const nums = subset.map(r => parseFloat(String(r[yCol]))).filter(v => !isNaN(v));
        return nums.length ? parseFloat((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2)) : 0;
      });
    }

    const dataset = {
      label: yMetric === "count" ? "Count" : `Mean of ${yCol}`,
      data: chartValues,
      backgroundColor: labels.map((_, i) => BRAND[i % BRAND.length]),
      borderColor: labels.map((_, i) => BRAND[i % BRAND.length]),
      borderRadius: 6,
      tension: 0.4,
    };
    setManualChart({ labels, datasets: [dataset] });
  };

  // --- Auto analysis computed from real data ---
  const numCols = columns.filter(c => isNumericCol(data, c));
  const catCols = columns.filter(c => !isNumericCol(data, c));

  // First numeric col distribution (e.g. Likert / scores)
  const firstNumCol = numCols[0];
  const firstCatCol = catCols[0];
  const secondCatCol = catCols[1];

  const distCounts = firstNumCol ? valueCounts(data, firstNumCol) : {};
  const distLabels = Object.keys(distCounts).sort((a, b) => parseFloat(a) - parseFloat(b));
  const barChartData = {
    labels: distLabels,
    datasets: [{
      label: firstNumCol || "Values",
      data: distLabels.map(l => distCounts[l]),
      backgroundColor: distLabels.map((_, i) => BRAND[i % BRAND.length]),
      borderRadius: 6,
    }],
  };

  const catCounts = firstCatCol ? valueCounts(data, firstCatCol) : {};
  const pieChartData = {
    labels: Object.keys(catCounts),
    datasets: [{
      data: Object.values(catCounts),
      backgroundColor: Object.keys(catCounts).map((_, i) => BRAND[i % BRAND.length]),
      borderWidth: 0,
    }],
  };

  // Line: second numeric col trend if there's a time col
  const timeCol = columns.find(c => /week|time|period|month|day/i.test(c));
  const secondNumCol = numCols[1];
  let lineChartData: any = null;
  if (timeCol && secondNumCol && firstNumCol) {
    const groups: Record<string, number[][]> = {};
    data.forEach(r => {
      const t = String(r[timeCol]);
      if (!groups[t]) groups[t] = [[], []];
      const v1 = parseFloat(String(r[firstNumCol]));
      const v2 = parseFloat(String(r[secondNumCol]));
      if (!isNaN(v1)) groups[t][0].push(v1);
      if (!isNaN(v2)) groups[t][1].push(v2);
    });
    const times = Object.keys(groups).sort();
    const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    lineChartData = {
      labels: times.map(t => `${timeCol} ${t}`),
      datasets: [
        { label: firstNumCol, data: times.map(t => parseFloat(avg(groups[t][0]).toFixed(2))), borderColor: "#6366f1", backgroundColor: "rgba(99,102,241,0.1)", tension: 0.4, fill: true },
        { label: secondNumCol, data: times.map(t => parseFloat(avg(groups[t][1]).toFixed(2))), borderColor: "#a78bfa", backgroundColor: "rgba(167,139,250,0.1)", tension: 0.4, fill: true },
      ],
    };
  }

  // Summary stats
  const summaryStats = numCols.slice(0, 4).map(col => ({
    col,
    ...computeStats(data, col),
  })).filter(Boolean);

  const [activeChart, setActiveChart] = useState<"bar" | "pie" | "line">("bar");

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Data Analysis</h1>
          <p className="text-zinc-400 text-sm">Upload your questionnaire data to generate charts and AI insights.</p>
        </div>
        {data.length > 0 && (
          <button
            onClick={() => { setData([]); setColumns([]); setFileName(""); setManualChart(null); }}
            className="flex items-center gap-2 glass hover:bg-white/8 text-zinc-400 hover:text-white text-sm px-4 py-2.5 rounded-xl transition-all"
          >
            <X className="w-4 h-4" /> Clear
          </button>
        )}
      </div>

      {/* Upload zone */}
      {data.length === 0 && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all mb-8 ${dragOver ? "border-brand-500/60 bg-brand-500/5" : "border-white/10 hover:border-brand-500/40"}`}
        >
          <FileSpreadsheet className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
          <div className="text-zinc-300 font-medium mb-1">Drop your questionnaire data here</div>
          <div className="text-zinc-600 text-sm mb-4">CSV or Excel (.xlsx) • Max 20MB</div>
          <span className="text-sm text-brand-400 font-medium glass px-4 py-2 rounded-lg">Browse files</span>
          <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={e => { if (e.target.files?.[0]) parseFile(e.target.files[0]); }} />
        </div>
      )}

      {/* Test file hint */}
      {data.length === 0 && (
        <p className="text-center text-xs text-zinc-600 -mt-4 mb-8">
          Need a test file?{" "}
          <a href="/test_questionnaire.csv" download className="text-brand-400 hover:text-brand-300 transition-colors">
            Download test_questionnaire.csv
          </a>
        </p>
      )}

      {data.length > 0 && (
        <>
          {/* Dataset info bar */}
          <div className="flex items-center gap-3 glass rounded-xl p-4 mb-6 border border-emerald-500/15">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="flex-1">
              <span className="text-xs font-medium text-emerald-300">Dataset loaded:</span>
              <span className="text-xs text-zinc-400 ml-2">{fileName}</span>
              <span className="text-xs text-zinc-600 ml-2">• {data.length} rows • {columns.length} columns</span>
            </div>
            <button onClick={() => fileRef.current?.click()} className="text-xs text-zinc-500 hover:text-zinc-300 glass px-3 py-1.5 rounded-lg transition-all">
              Replace
            </button>
            <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={e => { if (e.target.files?.[0]) parseFile(e.target.files[0]); }} />
          </div>

          {/* Mode toggle */}
          <div className="flex gap-1 p-1 glass rounded-xl w-fit mb-8">
            {[{ id: "auto", icon: Sparkles, label: "Auto Analysis" }, { id: "manual", icon: Table2, label: "Chart Builder" }].map(m => (
              <button key={m.id} onClick={() => setMode(m.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === m.id ? "bg-brand-600 text-white" : "text-zinc-400 hover:text-white"}`}>
                <m.icon className="w-3.5 h-3.5" /> {m.label}
              </button>
            ))}
          </div>

          {/* ── AUTO MODE ── */}
          {mode === "auto" && (
            <div>
              {/* Summary stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {summaryStats.map((s: any) => (
                  <div key={s.col} className="glass rounded-xl p-4">
                    <div className="text-[10px] text-zinc-500 mb-1 truncate uppercase tracking-wider">{s.col}</div>
                    <div className="text-xl font-bold text-white">{s.mean}</div>
                    <div className="text-xs text-zinc-600 mt-0.5">avg • σ {s.std}</div>
                  </div>
                ))}
                {summaryStats.length === 0 && (
                  <div className="col-span-4 glass rounded-xl p-4 text-center text-zinc-600 text-sm">No numeric columns detected</div>
                )}
              </div>

              {/* AI insights */}
              <div className="glass rounded-xl p-5 mb-6 border border-brand-500/15">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  <span className="text-sm font-semibold text-white">Auto Insights</span>
                </div>
                <ul className="space-y-2 text-sm text-zinc-400">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    Dataset has <strong className="text-white">{data.length}</strong> responses across <strong className="text-white">{columns.length}</strong> variables — {numCols.length} numeric, {catCols.length} categorical.
                  </li>
                  {firstNumCol && (
                    <li className="flex items-start gap-2">
                      <TrendingUp className="w-4 h-4 text-brand-400 mt-0.5 shrink-0" />
                      <span><strong className="text-white">{firstNumCol}</strong>: mean = {computeStats(data, firstNumCol)?.mean}, σ = {computeStats(data, firstNumCol)?.std}, range [{computeStats(data, firstNumCol)?.min} – {computeStats(data, firstNumCol)?.max}].</span>
                    </li>
                  )}
                  {firstCatCol && (
                    <li className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                      <span>Most common <strong className="text-white">{firstCatCol}</strong>: <strong className="text-white">{Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0]?.[0]}</strong> ({Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0]?.[1]} respondents).</span>
                    </li>
                  )}
                  {timeCol && secondNumCol && (
                    <li className="flex items-start gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      Time-series data detected on <strong className="text-white">{timeCol}</strong> — trend chart shows <strong className="text-white">{firstNumCol}</strong> vs <strong className="text-white">{secondNumCol}</strong> over time.
                    </li>
                  )}
                </ul>
              </div>

              {/* Chart tabs */}
              <div className="mb-4 flex gap-2 flex-wrap">
                {[
                  { id: "bar", icon: BarChart3, label: firstNumCol ? `Distribution: ${firstNumCol}` : "Distribution" },
                  { id: "pie", icon: PieChart, label: firstCatCol ? `Breakdown: ${firstCatCol}` : "Category Split" },
                  ...(lineChartData ? [{ id: "line", icon: TrendingUp, label: "Trend Over Time" }] : []),
                ].map((c: any) => (
                  <button key={c.id} onClick={() => setActiveChart(c.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${activeChart === c.id ? "bg-brand-600/20 text-brand-300 border border-brand-500/30" : "glass text-zinc-500 hover:text-zinc-300"}`}>
                    <c.icon className="w-3.5 h-3.5" /> {c.label}
                  </button>
                ))}
              </div>

              <div className="glass rounded-2xl p-6">
                <div className="h-72">
                  {activeChart === "bar" && <Bar data={barChartData} options={CHART_OPTS as any} />}
                  {activeChart === "pie" && <Pie data={pieChartData} options={PIE_OPTS} />}
                  {activeChart === "line" && lineChartData && <Line data={lineChartData} options={CHART_OPTS as any} />}
                </div>
              </div>

              {/* Data preview table */}
              <div className="mt-6 glass rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 flex items-center gap-2">
                  <Table2 className="w-4 h-4 text-zinc-500" />
                  <span className="text-xs font-semibold text-zinc-400">Data Preview</span>
                  <span className="ml-auto text-[10px] text-zinc-600">Showing first 10 rows of {data.length}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-white/5">
                        {columns.slice(0, 8).map(col => (
                          <th key={col} className="px-4 py-2.5 text-left text-zinc-500 font-medium whitespace-nowrap">{col}</th>
                        ))}
                        {columns.length > 8 && <th className="px-4 py-2.5 text-zinc-600">+{columns.length - 8} more</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {data.slice(0, 10).map((row, i) => (
                        <tr key={i} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                          {columns.slice(0, 8).map(col => (
                            <td key={col} className="px-4 py-2 text-zinc-400 whitespace-nowrap">{String(row[col] ?? "")}</td>
                          ))}
                          {columns.length > 8 && <td className="px-4 py-2 text-zinc-600">…</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── MANUAL BUILDER ── */}
          {mode === "manual" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="glass rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-white">Chart Builder</h3>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Chart Type</label>
                  <select value={chartType} onChange={e => setChartType(e.target.value as any)}
                    className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-3 text-sm text-zinc-300 focus:outline-none focus:border-brand-500 transition-all">
                    <option value="bar">Bar Chart</option>
                    <option value="pie">Pie Chart</option>
                    <option value="line">Line Chart</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Group By (X-Axis)</label>
                  <select value={xCol} onChange={e => setXCol(e.target.value)}
                    className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-3 text-sm text-zinc-300 focus:outline-none focus:border-brand-500 transition-all">
                    {columns.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Metric</label>
                  <select value={yMetric} onChange={e => setYMetric(e.target.value as any)}
                    className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-3 text-sm text-zinc-300 focus:outline-none focus:border-brand-500 transition-all">
                    <option value="count">Count</option>
                    <option value="mean">Mean of column…</option>
                  </select>
                </div>

                {yMetric === "mean" && (
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">Numeric Column</label>
                    <select value={yCol} onChange={e => setYCol(e.target.value)}
                      className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-3 text-sm text-zinc-300 focus:outline-none focus:border-brand-500 transition-all">
                      {numCols.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                )}

                <button onClick={buildManualChart}
                  className="w-full bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                  <BarChart3 className="w-4 h-4" /> Generate Chart
                </button>
              </div>

              <div className="lg:col-span-2 glass rounded-2xl p-6 flex flex-col">
                <div className="text-sm font-medium text-zinc-400 mb-4">Chart Preview</div>
                <div className="flex-1 min-h-64">
                  {manualChart ? (
                    chartType === "bar" ? <Bar data={manualChart} options={CHART_OPTS as any} /> :
                    chartType === "pie" ? <Pie data={manualChart} options={PIE_OPTS} /> :
                    <Line data={manualChart} options={CHART_OPTS as any} />
                  ) : (
                    <div className="h-full flex items-center justify-center text-zinc-600 text-sm">
                      Configure options and click Generate Chart
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
