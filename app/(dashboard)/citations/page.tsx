"use client";
import { useState, useEffect } from "react";
import {
  Search, Quote, ExternalLink, Plus, CheckCircle,
  BookMarked, Copy, Download, Sparkles,
} from "lucide-react";
import { getSavedCitations, saveCitation, deleteCitation, Citation } from "@/app/actions/citations";
import { getProjects } from "@/app/actions/projects";

const citationStyles = ["APA 7th", "MLA 9th", "IEEE", "Chicago", "Harvard"];

const mockResults: Citation[] = [];

export default function CitationsPage() {
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState("APA 7th");
  const [saved, setSaved] = useState<Citation[]>([]);
  const [activeTab, setActiveTab] = useState<"search" | "saved">("search");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<Citation[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  // Project selector state
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");

  useEffect(() => {
    fetchSavedCitations();
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const { projects } = await getProjects();
    if (projects) {
      setProjects(projects);
      if (projects.length > 0) setSelectedProjectId(projects[0].id);
    }
  };

  const fetchSavedCitations = async () => {
    const { citations, error } = await getSavedCitations();
    if (error) {
      console.warn("Citations table may not exist yet. Run the SQL from walkthrough.md");
    }
    if (citations) setSaved(citations as any);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setSearching(true);
    setError(null);
    try {
      // Using the free Crossref API for academic citations
      const res = await fetch(`https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=15&select=DOI,title,author,container-title,issued,created,abstract,is-referenced-by-count`);
      
      if (!res.ok) throw new Error("Failed to fetch citations");
      
      const data = await res.json();
      
      const items: Citation[] = data.message.items.map((item: any) => {
        const title = item.title?.[0] || "Unknown Title";
        const authors = item.author?.map((a: any) => 
          `${a.family || ''}${a.family && a.given ? ', ' : ''}${a.given || ''}`.trim()
        ) || ["Unknown Author"];
        const journal = item["container-title"]?.[0] || "Unknown Journal";
        const year = item.issued?.["date-parts"]?.[0]?.[0] || item.created?.["date-parts"]?.[0]?.[0] || "Unknown Year";
        const doi = item.DOI || "";
        const rawAbstract = item.abstract || "No abstract available for this paper.";
        // Strip JATS XML tags often returned by Crossref
        const abstract = rawAbstract.replace(/<[^>]+>/g, '');
        const citations = item["is-referenced-by-count"] || 0;
        
        return {
          id: doi || Math.random().toString(36).substring(2, 9),
          title,
          authors,
          journal,
          year,
          doi,
          abstract,
          citations
        };
      });
      
      setResults(items);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch search results. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const toggleSave = async (paper: Citation) => {
    const existing = saved.find((s) => s.doi === paper.doi);
    if (existing) {
      const { success } = await deleteCitation(existing.id);
      if (success) {
        setSaved((prev) => prev.filter((s) => s.id !== existing.id));
      }
    } else {
      const { citation } = await saveCitation({
        title: paper.title,
        authors: paper.authors,
        journal: paper.journal,
        year: paper.year,
        doi: paper.doi,
        abstract: paper.abstract,
        citations: paper.citations
      }, selectedProjectId); // Pass selected project ID
      if (citation) {
        setSaved((prev) => [...prev, citation as any]);
      } else {
        alert("Failed to save citation. Have you run the SQL from walkthrough.md in Supabase?");
      }
    }
  };

  const isSaved = (doi: string) => saved.some((s) => s.doi === doi);

  const formatCitation = (paper: Citation, style: string): string => {
    const authorsAPA = paper.authors.join(", ");
    if (style === "APA 7th") {
      return `${authorsAPA} (${paper.year}). ${paper.title}. *${paper.journal}*. ${paper.doi ? `https://doi.org/${paper.doi}` : ''}`;
    } else if (style === "MLA 9th") {
      const firstAuthor = paper.authors[0] || "Unknown";
      return `${firstAuthor}${paper.authors.length > 1 ? ' et al.' : ''} "${paper.title}." *${paper.journal}*, ${paper.year}.`;
    } else if (style === "IEEE") {
      const firstAuthor = (paper.authors[0] || "Unknown").split(",")[0];
      return `${firstAuthor}${paper.authors.length > 1 ? ' et al.' : ''}, "${paper.title}," *${paper.journal}*, ${paper.year}.`;
    }
    return `${authorsAPA} (${paper.year}). ${paper.title}. ${paper.journal}.`;
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Citation Engine</h1>
        <p className="text-zinc-400 text-sm">Search millions of academic papers via Crossref and insert formatted citations.</p>
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            id="citation-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, author, DOI, or keywords..."
            className="w-full bg-surface-900 border border-white/8 rounded-xl py-3.5 pl-11 pr-4 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 transition-all"
          />
        </div>
        <select
          value={style}
          onChange={(e) => setStyle(e.target.value)}
          className="bg-surface-900 border border-white/8 rounded-xl px-4 py-3.5 md:py-0 text-sm text-zinc-300 focus:outline-none focus:border-brand-500 transition-all"
        >
          {citationStyles.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={searching || !query.trim()}
          className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-medium text-sm px-8 py-3.5 rounded-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {searching ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Search className="w-4 h-4" />
          )}
          Search
        </button>
      </form>

      {/* Project Selector & AI suggestion */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 flex items-center gap-3 glass rounded-xl p-4 border border-brand-500/15">
          <Sparkles className="w-4 h-4 text-brand-400 shrink-0" />
          <p className="text-xs text-zinc-400">
            <span className="text-brand-300 font-medium">AI Suggestion:</span> Try searching for <em>digital well-being interventions</em> and <em>FOMO in adolescents</em>.
          </p>
        </div>
        
        <div className="glass rounded-xl p-4 border border-white/5 flex items-center gap-3">
          <label className="text-xs font-medium text-zinc-400 whitespace-nowrap">Save to project:</label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="bg-surface-900 border border-white/8 rounded-lg px-3 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-brand-500 transition-all min-w-40"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
            {projects.length === 0 && <option value="">No projects found</option>}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 glass rounded-xl w-fit">
        <button
          onClick={() => setActiveTab("search")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "search" ? "bg-brand-600 text-white" : "text-zinc-400 hover:text-white"}`}
        >
          Search Results ({results.length})
        </button>
        <button
          onClick={() => setActiveTab("saved")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "saved" ? "bg-brand-600 text-white" : "text-zinc-400 hover:text-white"}`}
        >
          <span className="flex items-center gap-1.5">
            <BookMarked className="w-3.5 h-3.5" />
            Saved ({saved.length})
          </span>
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl p-4 mb-6">
          {error}
        </div>
      )}

      {/* Results List */}
      {activeTab === "search" && (
        <div className="space-y-4">
          {results.length === 0 && !searching && !error && (
            <div className="text-center py-16 text-zinc-600">
              <Search className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No results found. Try a different search term.</p>
            </div>
          )}
          
          {results.map((paper) => (
            <div key={paper.id} className="glass rounded-2xl p-5 hover:bg-white/3 transition-all">
              <div className="flex flex-col md:flex-row items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium text-sm mb-1 leading-snug">{paper.title}</h3>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-500 mb-3">
                    <span>{paper.authors.slice(0, 2).join(", ")}{paper.authors.length > 2 ? " et al." : ""}</span>
                    <span className="text-zinc-700">•</span>
                    <span className="text-brand-400">{paper.journal}</span>
                    <span className="text-zinc-700">•</span>
                    <span>{paper.year}</span>
                    <span className="text-zinc-700">•</span>
                    <span>{paper.citations} citations</span>
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">{paper.abstract}</p>

                  {/* Formatted citation preview */}
                  <div className="mt-3 bg-surface-900 rounded-lg p-3 flex items-start gap-2">
                    <Quote className="w-3.5 h-3.5 text-zinc-600 mt-0.5 shrink-0" />
                    <p className="text-xs text-zinc-400 leading-relaxed italic">{formatCitation(paper, style)}</p>
                    <button
                      title="Copy citation"
                      onClick={() => navigator.clipboard?.writeText(formatCitation(paper, style))}
                      className="shrink-0 text-zinc-600 hover:text-zinc-300 transition-colors ml-auto"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col gap-2 shrink-0 w-full md:w-auto mt-4 md:mt-0">
                  <button
                    onClick={() => toggleSave(paper)}
                    className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                      isSaved(paper.id)
                        ? "bg-brand-600/20 text-brand-300 border border-brand-500/30"
                        : "glass text-zinc-400 hover:text-white"
                    }`}
                  >
                    {isSaved(paper.doi) ? (
                      <><CheckCircle className="w-3.5 h-3.5" /> Saved</>
                    ) : (
                      <><Plus className="w-3.5 h-3.5" /> Save</>
                    )}
                  </button>
                  {paper.doi && (
                    <a
                      href={`https://doi.org/${paper.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs glass text-zinc-400 hover:text-white transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> View
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Saved Tab */}
      {activeTab === "saved" && (
        <div className="space-y-3">
          {saved.length === 0 ? (
            <div className="text-center py-16 text-zinc-600">
              <BookMarked className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No saved citations yet. Search and save papers above.</p>
            </div>
          ) : (
            <>
              <div className="flex justify-end mb-2">
                <button className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white glass px-3 py-2 rounded-lg transition-all">
                  <Download className="w-3.5 h-3.5" /> Export References (.docx)
                </button>
              </div>
              {saved.map((paper) => (
                <div key={paper.id} className="glass rounded-xl p-4">
                  <div className="text-xs text-zinc-400 italic leading-relaxed">{formatCitation(paper, style)}</div>
                  <div className="flex gap-2 mt-3">
                    <button className="text-[10px] text-zinc-600 hover:text-zinc-300 transition-colors">Insert into editor</button>
                    <span className="text-zinc-700">•</span>
                    <button onClick={() => toggleSave(paper)} className="text-[10px] text-red-500 hover:text-red-400 transition-colors">Remove</button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
