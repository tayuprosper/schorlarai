"use client";
import { useState } from "react";
import {
  Upload, BarChart3, PieChart, TrendingUp, Table2,
  Sparkles, Download, ChevronDown, RefreshCw, FileSpreadsheet,
  CheckCircle, AlertCircle,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Pie, Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend);

const chartDefaults = {
  plugins: { legend: { labels: { color: "#a1a1aa", font: { size: 11 } } } },
  scales: { x: { ticks: { color: "#71717a" }, grid: { color: "rgba(255,255,255,0.04)" } }, y: { ticks: { color: "#71717a" }, grid: { color: "rgba(255,255,255,0.04)" } } },
};

const barData = {
  labels: ["Strongly Agree", "Agree", "Neutral", "Disagree", "Strongly Disagree"],
  datasets: [{
    label: "Responses",
    data: [42, 67, 23, 18, 8],
    backgroundColor: ["#6366f1", "#818cf8", "#a5b4fc", "#c7d6fe", "#e0e9ff"],
    borderRadius: 6,
  }],
};

const pieData = {
  labels: ["Male", "Female", "Non-binary", "Prefer not to say"],
  datasets: [{
    data: [52, 89, 14, 7],
    backgroundColor: ["#6366f1", "#a78bfa", "#34d399", "#fbbf24"],
    borderWidth: 0,
  }],
};

const lineData = {
  labels: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"],
  datasets: [
    {
      label: "Anxiety Score (avg)",
      data: [6.2, 5.8, 5.1, 4.7, 4.3, 3.9],
      borderColor: "#6366f1",
      backgroundColor: "rgba(99,102,241,0.1)",
      tension: 0.4,
      fill: true,
    },
    {
      label: "Social Media Hours (avg)",
      data: [5.1, 4.8, 4.2, 3.9, 3.5, 3.1],
      borderColor: "#a78bfa",
      backgroundColor: "rgba(167,139,250,0.1)",
      tension: 0.4,
      fill: true,
    },
  ],
};

const mockStats = [
  { label: "Total Responses", value: "162", change: "+12 this week" },
  { label: "Avg. Score (Q1)", value: "3.8 / 5", change: "Scale: 1–5" },
  { label: "Completion Rate", value: "87%", change: "+4% vs last batch" },
  { label: "Std. Deviation", value: "1.24", change: "Q1 responses" },
];

export default function AnalysisPage() {
  const [mode, setMode] = useState<"auto" | "manual">("auto");
  const [uploaded, setUploaded] = useState(true); // Simulated
  const [activeChart, setActiveChart] = useState<"bar" | "pie" | "line">("bar");
  const [analyzing, setAnalyzing] = useState(false);

  const handleAutoAnalyze = async () => {
    setAnalyzing(true);
    await new Promise((r) => setTimeout(r, 2000));
    setAnalyzing(false);
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Data Analysis</h1>
          <p className="text-zinc-400 text-sm">Analyze your questionnaire data automatically or build custom charts.</p>
        </div>
        <button className="flex items-center gap-2 glass hover:bg-white/8 text-zinc-300 hover:text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all">
          <Download className="w-4 h-4" /> Export Report
        </button>
      </div>

      {/* Upload zone (if not uploaded) */}
      {!uploaded && (
        <div className="border-2 border-dashed border-white/10 rounded-2xl p-16 text-center hover:border-brand-500/40 transition-colors cursor-pointer group mb-8">
          <FileSpreadsheet className="w-12 h-12 text-zinc-600 mx-auto mb-4 group-hover:text-brand-400 transition-colors" />
          <div className="text-zinc-300 font-medium mb-1">Drop your questionnaire data here</div>
          <div className="text-zinc-600 text-sm mb-4">CSV or Excel (.xlsx) • Max 20MB</div>
          <button className="text-sm text-brand-400 hover:text-brand-300 font-medium glass px-4 py-2 rounded-lg transition-all">
            Browse files
          </button>
        </div>
      )}

      {uploaded && (
        <>
          {/* Dataset info bar */}
          <div className="flex items-center gap-3 glass rounded-xl p-4 mb-6 border border-emerald-500/15">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="flex-1">
              <span className="text-xs font-medium text-emerald-300">Dataset loaded:</span>
              <span className="text-xs text-zinc-400 ml-2">questionnaire_responses_batch2.csv</span>
              <span className="text-xs text-zinc-600 ml-2">• 162 rows • 18 columns</span>
            </div>
            <button className="text-xs text-zinc-500 hover:text-zinc-300 glass px-3 py-1.5 rounded-lg transition-all">
              Replace file
            </button>
          </div>

          {/* Mode toggle */}
          <div className="flex gap-1 p-1 glass rounded-xl w-fit mb-8">
            <button
              onClick={() => setMode("auto")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === "auto" ? "bg-brand-600 text-white" : "text-zinc-400 hover:text-white"}`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Auto Analysis
            </button>
            <button
              onClick={() => setMode("manual")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === "manual" ? "bg-brand-600 text-white" : "text-zinc-400 hover:text-white"}`}
            >
              <Table2 className="w-3.5 h-3.5" /> Manual Builder
            </button>
          </div>

          {mode === "auto" && (
            <div>
              {/* Stats summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {mockStats.map((stat) => (
                  <div key={stat.label} className="glass rounded-xl p-4">
                    <div className="text-xs text-zinc-500 mb-1">{stat.label}</div>
                    <div className="text-xl font-bold text-white">{stat.value}</div>
                    <div className="text-xs text-zinc-600 mt-0.5">{stat.change}</div>
                  </div>
                ))}
              </div>

              {/* AI insights */}
              <div className="glass rounded-xl p-5 mb-6 border border-brand-500/15">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  <span className="text-sm font-semibold text-white">AI Insights</span>
                  <button onClick={handleAutoAnalyze} className="ml-auto flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
                    <RefreshCw className={`w-3.5 h-3.5 ${analyzing ? "animate-spin" : ""}`} /> Regenerate
                  </button>
                </div>
                <ul className="space-y-2 text-sm text-zinc-400">
                  <li className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    Strong positive correlation (r = 0.71) between daily social media hours and anxiety scores, consistent with your research hypothesis.
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                    Female respondents reported significantly higher anxiety scores on Instagram (M=4.1) compared to male respondents (M=3.2). Consider addressing this gender disparity in your Discussion chapter.
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-brand-400 mt-0.5 shrink-0" />
                    The intervention group (restricted social media use) showed a 37% reduction in anxiety scores over 6 weeks — statistically significant (p &lt; 0.001).
                  </li>
                </ul>
              </div>

              {/* Charts */}
              <div className="mb-4 flex gap-2">
                {[{ id: "bar" as const, icon: BarChart3, label: "Likert Responses" }, { id: "pie" as const, icon: PieChart, label: "Demographics" }, { id: "line" as const, icon: TrendingUp, label: "Trend Over Time" }].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setActiveChart(c.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${activeChart === c.id ? "bg-brand-600/20 text-brand-300 border border-brand-500/30" : "glass text-zinc-500 hover:text-zinc-300"}`}
                  >
                    <c.icon className="w-3.5 h-3.5" /> {c.label}
                  </button>
                ))}
              </div>

              <div className="glass rounded-2xl p-6">
                <div className="h-72">
                  {activeChart === "bar" && (
                    <Bar data={barData} options={{ ...chartDefaults, responsive: true, maintainAspectRatio: false, plugins: { ...chartDefaults.plugins, title: { display: true, text: 'Q1: "Social media negatively affects my academic performance"', color: "#a1a1aa", font: { size: 12 } } } }} />
                  )}
                  {activeChart === "pie" && (
                    <Pie data={pieData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "right", labels: { color: "#a1a1aa", font: { size: 11 } } }, title: { display: true, text: "Respondent Gender Distribution", color: "#a1a1aa", font: { size: 12 } } } }} />
                  )}
                  {activeChart === "line" && (
                    <Line data={lineData} options={{ ...chartDefaults, responsive: true, maintainAspectRatio: false, plugins: { ...chartDefaults.plugins, title: { display: true, text: "Anxiety & Social Media Usage Over 6-Week Intervention", color: "#a1a1aa", font: { size: 12 } } } }} />
                  )}
                </div>
              </div>
            </div>
          )}

          {mode === "manual" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Controls */}
              <div className="glass rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-white">Chart Builder</h3>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Chart Type</label>
                  <select className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-3 text-sm text-zinc-300 focus:outline-none focus:border-brand-500 transition-all">
                    <option>Bar Chart</option>
                    <option>Pie Chart</option>
                    <option>Line Chart</option>
                    <option>Scatter Plot</option>
                    <option>Histogram</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">X-Axis Variable</label>
                  <select className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-3 text-sm text-zinc-300 focus:outline-none focus:border-brand-500 transition-all">
                    <option>Q1 — Social media impacts academics</option>
                    <option>Q2 — Hours per day on social media</option>
                    <option>Q3 — Anxiety level (1–10)</option>
                    <option>Gender</option>
                    <option>Age Group</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Y-Axis / Metric</label>
                  <select className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-3 text-sm text-zinc-300 focus:outline-none focus:border-brand-500 transition-all">
                    <option>Count</option>
                    <option>Percentage</option>
                    <option>Mean</option>
                    <option>Sum</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Filter By</label>
                  <select className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-3 text-sm text-zinc-300 focus:outline-none focus:border-brand-500 transition-all">
                    <option>All respondents</option>
                    <option>Gender: Female</option>
                    <option>Gender: Male</option>
                    <option>Age: 18–22</option>
                    <option>Age: 23–27</option>
                  </select>
                </div>

                <button className="w-full bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                  <BarChart3 className="w-4 h-4" /> Generate Chart
                </button>
              </div>

              {/* Preview */}
              <div className="lg:col-span-2 glass rounded-2xl p-6 flex flex-col">
                <div className="text-sm font-medium text-zinc-400 mb-4">Chart Preview</div>
                <div className="flex-1 min-h-64">
                  <Bar data={barData} options={{ ...chartDefaults, responsive: true, maintainAspectRatio: false }} />
                </div>
                <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                  <button className="flex items-center gap-1.5 text-xs glass px-3 py-2 rounded-lg text-zinc-400 hover:text-white transition-all">
                    <Download className="w-3.5 h-3.5" /> Export PNG
                  </button>
                  <button className="flex items-center gap-1.5 text-xs glass px-3 py-2 rounded-lg text-zinc-400 hover:text-white transition-all">
                    Add to Report
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
