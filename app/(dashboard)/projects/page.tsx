"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus, FolderOpen, Clock, Search, Filter,
  MoreHorizontal, Trash2, Copy, ArrowUpRight,
} from "lucide-react";
import { getProjects } from "@/app/actions/projects";

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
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

  const filtered = projects.filter((p) => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.topic.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || p.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">All Projects</h1>
          <p className="text-zinc-400 text-sm">{projects.length} research project{projects.length !== 1 ? "s" : ""}</p>
        </div>
        <Link
          href="/dashboard"
          className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-all"
        >
          <Plus className="w-4 h-4" /> New Project
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 pl-10 pr-4 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-brand-500 transition-all"
          />
        </div>
        <div className="flex gap-1 p-1 glass rounded-xl">
          {[
            { id: "all", label: "All" },
            { id: "active", label: "In Progress" },
            { id: "complete", label: "Complete" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === f.id ? "bg-brand-600 text-white" : "text-zinc-400 hover:text-white"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Project grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((project) => (
          <div key={project.id} className="glass rounded-2xl p-5 flex flex-col hover:bg-white/4 transition-all border border-transparent hover:border-white/8 group">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600/30 to-accent-600/20 flex items-center justify-center border border-brand-500/20">
                <FolderOpen className="w-5 h-5 text-brand-400" />
              </div>
              <button className="p-1.5 rounded-lg text-zinc-600 hover:text-zinc-300 hover:bg-white/5 transition-all opacity-0 group-hover:opacity-100">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-white font-semibold text-sm leading-snug mb-1 line-clamp-2 flex-1">{project.title}</h3>
            <div className="text-xs text-brand-400 mb-4">{project.topic}</div>

            <div className="flex items-center gap-3 text-xs text-zinc-600 mb-4">
              <span>{project.chapters} chapters</span>
              <span>·</span>
              <span>{project.citations} citations</span>
              <span>·</span>
              <span>{project.style}</span>
            </div>

            {/* Progress */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs text-zinc-500 mb-1.5">
                <span>Progress</span>
                <span>{project.progress}%</span>
              </div>
              <div className="h-1.5 bg-surface-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-500 to-accent-500 rounded-full"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/5">
              <div className="flex items-center gap-1 text-xs text-zinc-600">
                <Clock className="w-3 h-3" /> {new Date(project.updated_at).toLocaleDateString()}
              </div>
              <div className="flex items-center gap-1">
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${project.status === "complete" ? "bg-emerald-500/15 text-emerald-400" : "bg-brand-500/15 text-brand-400"}`}>
                  {project.status === "complete" ? "Complete" : "Active"}
                </span>
                <Link
                  href={`/projects/${project.id}`}
                  className="flex items-center gap-1 text-xs text-zinc-500 hover:text-brand-400 ml-2 transition-colors"
                >
                  Open <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        ))}

        {/* New project card */}
        <Link
          href="/dashboard"
          className="glass rounded-2xl p-5 flex flex-col items-center justify-center border-2 border-dashed border-white/8 hover:border-brand-500/30 hover:bg-white/3 transition-all min-h-48 group"
        >
          <div className="w-10 h-10 rounded-xl glass flex items-center justify-center mb-3 group-hover:bg-brand-600/20 transition-all">
            <Plus className="w-5 h-5 text-zinc-600 group-hover:text-brand-400 transition-colors" />
          </div>
          <div className="text-sm text-zinc-500 group-hover:text-zinc-300 transition-colors font-medium">New project</div>
          <div className="text-xs text-zinc-700 mt-1">Start from scratch or upload a document</div>
        </Link>

        {loading ? (
          <div className="col-span-full text-center py-16 text-zinc-500">
            Loading projects...
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full text-center py-16 text-zinc-600">
            <FolderOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No projects match your search.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
