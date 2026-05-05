'use client';

import { useState, useEffect, useRef } from 'react';
import { Quote, Search, BookMarked } from 'lucide-react';
import { Citation } from '@/app/actions/citations';

interface CitationMentionProps {
  citations: Citation[];
  onSelect: (citation: Citation) => void;
  onClose: () => void;
  coords: { top: number; left: number };
}

export default function CitationMention({ citations, onSelect, onClose, coords }: CitationMentionProps) {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = citations.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    c.authors.some(a => a.toLowerCase().includes(search.toLowerCase()))
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        setSelectedIndex(prev => (prev + 1) % filtered.length);
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        setSelectedIndex(prev => (prev - 1 + filtered.length) % filtered.length);
        e.preventDefault();
      } else if (e.key === 'Enter') {
        if (filtered[selectedIndex]) {
          onSelect(filtered[selectedIndex]);
        }
        e.preventDefault();
      } else if (e.key === 'Escape') {
        onClose();
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filtered, selectedIndex, onSelect, onClose]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div 
      ref={containerRef}
      style={{ top: coords.top, left: coords.left }}
      className="fixed z-50 w-80 glass rounded-2xl shadow-2xl border border-white/10 overflow-hidden flex flex-col max-h-96 animate-in fade-in zoom-in duration-200"
    >
      <div className="p-3 border-b border-white/5 bg-white/5">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
          <input
            autoFocus
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved citations..."
            className="w-full bg-surface-900 border border-white/5 rounded-lg py-1.5 pl-8 pr-3 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-brand-500 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-zinc-600">
            <BookMarked className="w-8 h-8 mx-auto mb-2 opacity-20" />
            <p className="text-[10px]">No saved citations found</p>
          </div>
        ) : (
          filtered.map((citation, idx) => (
            <button
              key={citation.id}
              onClick={() => onSelect(citation)}
              onMouseEnter={() => setSelectedIndex(idx)}
              className={`w-full text-left p-2.5 rounded-xl transition-all flex gap-3 group ${
                selectedIndex === idx ? 'bg-brand-600/20 border-brand-500/30 border' : 'border border-transparent hover:bg-white/5'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center transition-colors ${
                selectedIndex === idx ? 'bg-brand-500/20 text-brand-400' : 'bg-white/5 text-zinc-500'
              }`}>
                <Quote className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className={`text-[11px] font-medium leading-snug truncate mb-0.5 ${
                  selectedIndex === idx ? 'text-brand-200' : 'text-zinc-300'
                }`}>
                  {citation.title}
                </div>
                <div className="text-[10px] text-zinc-500 truncate italic">
                  {citation.authors.join(', ')} ({citation.year})
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      <div className="p-2 border-t border-white/5 bg-white/2 flex items-center justify-between text-[10px] text-zinc-600">
        <span>↑↓ to navigate · ↵ to select</span>
        <span>{filtered.length} results</span>
      </div>
    </div>
  );
}
