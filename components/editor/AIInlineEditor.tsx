'use client';

import { useState, useEffect, useRef } from 'react';
import { Sparkles, Wand2, RefreshCw, AlignLeft, MessageSquare, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AIInlineEditorProps {
  onApply: (prompt: string, mode: string) => void;
  onClose: () => void;
  selectedText: string;
}

export default function AIInlineEditor({ onApply, onClose, selectedText }: AIInlineEditorProps) {
  const [prompt, setPrompt] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && prompt.trim()) {
      onApply(prompt, 'custom');
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const quickActions = [
    { id: 'improve', icon: RefreshCw, label: 'Improve', color: 'text-blue-400' },
    { id: 'expand', icon: AlignLeft, label: 'Expand', color: 'text-purple-400' },
    { id: 'tone', icon: MessageSquare, label: 'Academic Tone', color: 'text-emerald-400' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden w-[400px] p-1"
    >
      {/* Input area */}
      <div className="flex items-center gap-2 px-3 py-2">
        <Sparkles className="w-4 h-4 text-brand-400 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={selectedText ? "Ask assistant to edit selection..." : "Ask assistant to write something..."}
          className="bg-transparent border-none outline-none text-sm text-white placeholder-zinc-500 w-full py-1"
        />
        {prompt.trim() ? (
          <button
            onClick={() => onApply(prompt, 'custom')}
            className="p-1.5 rounded-lg bg-brand-600 text-white hover:bg-brand-500 transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/5 text-zinc-500 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Quick Actions */}
      {selectedText && (
        <div className="flex items-center gap-1 px-1 pb-1 pt-0.5 border-t border-white/5">
          {quickActions.map((action) => (
            <button
              key={action.id}
              onClick={() => onApply('', action.id)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-white/5 text-zinc-400 hover:text-white transition-all group flex-1"
            >
              <action.icon className={`w-3.5 h-3.5 ${action.color} group-hover:scale-110 transition-transform`} />
              <span className="text-[11px] font-medium">{action.label}</span>
            </button>
          ))}
        </div>
      )}
      
      {!selectedText && (
        <div className="px-3 pb-2 pt-1">
          <p className="text-[10px] text-zinc-500 italic">
            Tip: Highlight text to see editing options
          </p>
        </div>
      )}
    </motion.div>
  );
}
