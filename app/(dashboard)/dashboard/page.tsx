"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  FolderOpen,
  Clock,
  FileText,
  Sparkles,
  ArrowRight,
  Upload,
  BookOpen,
  X,
} from "lucide-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getProjects, createProject } from "@/app/actions/projects";

const mockProjects = [
  {
    id: "1",
    title: "The Impact of Social Media on Mental Health Among University Students",
    topic: "Social Media & Mental Health",
    updatedAt: "2 hours ago",
    progress: 65,
    chapters: 4,
    citations: 23,
    status: "active",
  },
  {
    id: "2",
    title: "Renewable Energy Adoption Barriers in Sub-Saharan Africa",
    topic: "Renewable Energy Policy",
    updatedAt: "Yesterday",
    progress: 30,
    chapters: 2,
    citations: 11,
    status: "active",
  },
  {
    id: "3",
    title: "Machine Learning Applications in Early Disease Detection",
    topic: "AI in Healthcare",
    updatedAt: "3 days ago",
    progress: 90,
    chapters: 6,
    citations: 47,
    status: "complete",
  },
];

const quickActions = [
  { icon: Sparkles, label: "AI Write Chapter", desc: "Let AI draft a section", href: "/projects/1", color: "from-brand-500 to-accent-500" },
  { icon: BookOpen, label: "Find Citations", desc: "Search academic papers", href: "/citations", color: "from-violet-500 to-purple-500" },
  { icon: FileText, label: "Analyze Data", desc: "Upload questionnaire CSV", href: "/analysis", color: "from-emerald-500 to-teal-500" },
];

function NewProjectModal({ onClose, onProjectCreated }: { onClose: () => void, onProjectCreated: () => void }) {
  const [step, setStep] = useState<"choose" | "manual" | "upload">("choose");
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState("APA 7th");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCreate = async () => {
    if (!title || !topic) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("topic", topic);
    formData.append("style", style);
    
    const { project, error } = await createProject(formData);
    setLoading(false);
    if (!error && project) {
       onProjectCreated();
       router.push(`/projects/${project.id}`);
    } else {
       console.error(error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass-strong rounded-2xl p-8 w-full max-w-lg border border-white/10">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition-colors">
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white mb-2">New Research Project</h2>
        <p className="text-zinc-400 text-sm mb-6">Start from scratch or upload an existing document.</p>

        {step === "choose" && (
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setStep("manual")}
              className="glass rounded-xl p-5 text-left hover:bg-white/8 transition-all group border border-white/5 hover:border-brand-500/30"
            >
              <Sparkles className="w-8 h-8 text-brand-400 mb-3 group-hover:scale-110 transition-transform" />
              <div className="font-semibold text-white text-sm mb-1">Start from Scratch</div>
              <div className="text-zinc-500 text-xs">Enter your topic and let AI help you build</div>
            </button>
            <button
              onClick={() => setStep("upload")}
              className="glass rounded-xl p-5 text-left hover:bg-white/8 transition-all group border border-white/5 hover:border-brand-500/30"
            >
              <Upload className="w-8 h-8 text-accent-400 mb-3 group-hover:scale-110 transition-transform" />
              <div className="font-semibold text-white text-sm mb-1">Upload Document</div>
              <div className="text-zinc-500 text-xs">Upload PDF/DOCX — AI reads your topic</div>
            </button>
          </div>
        )}

        {step === "manual" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Project Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., The Impact of Climate Policy on..."
                className="w-full bg-surface-900 border border-white/8 rounded-xl py-3 px-4 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Research Topic / Keywords</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Describe your research topic in a few sentences..."
                rows={3}
                className="w-full bg-surface-900 border border-white/8 rounded-xl py-3 px-4 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 transition-all resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Citation Style</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full bg-surface-900 border border-white/8 rounded-xl py-3 px-4 text-sm text-zinc-200 focus:outline-none focus:border-brand-500 transition-all"
              >
                <option value="APA 7th">APA 7th Edition</option>
                <option value="MLA 9th">MLA 9th Edition</option>
                <option value="IEEE">IEEE</option>
                <option value="Chicago">Chicago</option>
                <option value="Harvard">Harvard</option>
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setStep("choose")} className="flex-1 py-3 rounded-xl glass text-zinc-300 text-sm font-medium hover:bg-white/8 transition-all">
                Back
              </button>
              <button
                onClick={handleCreate}
                disabled={loading || !title || !topic}
                className="flex-1 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold text-center transition-all disabled:opacity-50 flex items-center justify-center"
              >
                {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Create Project"}
              </button>
            </div>
          </div>
        )}

        {step === "upload" && (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-white/10 rounded-xl p-10 text-center hover:border-brand-500/40 transition-colors cursor-pointer group">
              <Upload className="w-10 h-10 text-zinc-600 mx-auto mb-3 group-hover:text-brand-400 transition-colors" />
              <div className="text-zinc-300 text-sm font-medium mb-1">Drop your document here</div>
              <div className="text-zinc-600 text-xs">PDF or DOCX • Max 50MB</div>
              <button className="mt-4 text-xs text-brand-400 hover:text-brand-300 font-medium transition-colors">
                Browse files
              </button>
            </div>
            <p className="text-zinc-500 text-xs text-center">
              Our AI will automatically extract your research topic, key themes, and structure.
            </p>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setStep("choose")} className="flex-1 py-3 rounded-xl glass text-zinc-300 text-sm font-medium hover:bg-white/8 transition-all">
                Back
              </button>
              <button className="flex-1 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all">
                Analyze Document
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [showModal, setShowModal] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    const { projects } = await getProjects();
    if (projects) setProjects(projects);
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const activeCount = projects.filter(p => p.status === 'active').length;

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {showModal && <NewProjectModal onClose={() => setShowModal(false)} onProjectCreated={() => { setShowModal(false); fetchProjects(); }} />}

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Good morning 👋</h1>
          <p className="text-zinc-400 text-sm mt-1">You have {activeCount} active research project{activeCount !== 1 && "s"}.</p>
        </div>
        <button
          id="new-project-btn"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-all"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {quickActions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="glass rounded-xl p-5 flex items-center gap-4 hover:bg-white/5 transition-all group"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
              <action.icon className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white">{action.label}</div>
              <div className="text-xs text-zinc-500">{action.desc}</div>
            </div>
            <ArrowRight className="w-4 h-4 text-zinc-600 ml-auto group-hover:text-zinc-400 group-hover:translate-x-1 transition-all" />
          </Link>
        ))}
      </div>

      {/* Projects */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Your Projects</h2>
        <Link href="/projects" className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
          View all →
        </Link>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-10 text-zinc-500">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="text-center py-10 text-zinc-500">No projects yet. Start one above!</div>
        ) : (
          projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="block glass rounded-2xl p-5 hover:bg-white/5 transition-all group border border-transparent hover:border-white/8"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <FolderOpen className="w-4 h-4 text-brand-400 shrink-0" />
                    <h3 className="text-white font-medium text-sm leading-snug truncate">{project.title}</h3>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-zinc-500 mt-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(project.updated_at).toLocaleDateString()}
                    </span>
                    <span>{project.chapters} chapters</span>
                    <span>{project.citations} citations</span>
                    <span className={`px-2 py-0.5 rounded-full font-medium ${project.status === "complete" ? "bg-emerald-500/15 text-emerald-400" : "bg-brand-500/15 text-brand-400"}`}>
                      {project.status === "complete" ? "Complete" : "In Progress"}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs text-zinc-500 mb-1">{project.progress}% done</div>
                  <div className="w-28 h-1.5 bg-surface-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-500 to-accent-500 rounded-full transition-all"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}

        {/* Empty state / new project prompt */}
        <button
          onClick={() => setShowModal(true)}
          className="w-full glass rounded-2xl p-5 border-2 border-dashed border-white/8 hover:border-brand-500/30 hover:bg-white/3 transition-all text-center group"
        >
          <Plus className="w-6 h-6 text-zinc-600 group-hover:text-brand-400 mx-auto mb-2 transition-colors" />
          <div className="text-sm text-zinc-500 group-hover:text-zinc-300 transition-colors">Start a new project</div>
        </button>
      </div>
    </div>
  );
}
