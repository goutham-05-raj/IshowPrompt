import React, { useState, useMemo } from 'react';
import { useBlueprintStore } from '../store/useBlueprintStore';
import {
  Copy, Check, ChevronDown, ChevronUp, ArrowLeft,
  Sparkles, Download, BookOpen
} from 'lucide-react';

// ─── Section metadata ────────────────────────────────────────────────────────
const SECTION_META: Record<string, { icon: string; color: string }> = {
  'ROLE DEFINITION':             { icon: '🎭', color: '#a78bfa' },
  'PROJECT OBJECTIVE':           { icon: '🎯', color: '#60a5fa' },
  'THINKING PROCESS':            { icon: '🧠', color: '#34d399' },
  'UX':                          { icon: '🎨', color: '#f472b6' },
  'DESIGN SYSTEM':               { icon: '🎨', color: '#f472b6' },
  'USER ROLES':                  { icon: '👥', color: '#fb923c' },
  'PERMISSIONS':                 { icon: '🔐', color: '#fb923c' },
  'FEATURE LIST':                { icon: '✨', color: '#facc15' },
  'DATABASE DESIGN':             { icon: '🗄️',  color: '#2dd4bf' },
  'API DESIGN':                  { icon: '🔌', color: '#818cf8' },
  'TECH STACK':                  { icon: '⚙️',  color: '#94a3b8' },
  'SECURITY':                    { icon: '🛡️',  color: '#f87171' },
  'PERFORMANCE':                 { icon: '⚡', color: '#fbbf24' },
  'SCALING':                     { icon: '📈', color: '#fbbf24' },
  'AI':                          { icon: '🤖', color: '#c084fc' },
  'ML':                          { icon: '🤖', color: '#c084fc' },
  'TESTING':                     { icon: '🧪', color: '#4ade80' },
  'DEPLOYMENT':                  { icon: '🚀', color: '#38bdf8' },
  'CI/CD':                       { icon: '🔄', color: '#38bdf8' },
  'CONSTRAINTS':                 { icon: '📋', color: '#e2e8f0' },
};

function getSectionMeta(header: string) {
  const upper = header.toUpperCase();
  for (const [key, val] of Object.entries(SECTION_META)) {
    if (upper.includes(key)) return val;
  }
  return { icon: '📌', color: '#94a3b8' };
}

// ─── Parse the master prompt into sections ───────────────────────────────────
interface Section {
  number: string;
  title: string;
  content: string;
  meta: { icon: string; color: string };
}

function parseSections(text: string): Section[] {
  // Match ### 1. TITLE or ## 1. TITLE patterns
  const regex = /(?:^|\n)(#{1,3})\s*(\d+)\.\s+([^\n]+)\n([\s\S]*?)(?=\n#{1,3}\s*\d+\.|$)/g;
  const sections: Section[] = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    const title = match[3].trim();
    const content = match[4].trim();
    if (content.length > 0) {
      sections.push({
        number: match[2],
        title,
        content,
        meta: getSectionMeta(title),
      });
    }
  }
  // Fallback: if no numbered sections found, show raw text
  if (sections.length === 0) {
    sections.push({
      number: '',
      title: 'Master Prompt',
      content: text,
      meta: { icon: '📄', color: '#94a3b8' },
    });
  }
  return sections;
}

// ─── Single section card ─────────────────────────────────────────────────────
function SectionCard({ section, index }: { section: Section; index: number }) {
  const [expanded, setExpanded] = useState(index === 0);
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(section.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Render markdown-like content
  const renderContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('#### ')) return <h4 key={i} className="text-sm font-bold mt-3 mb-1" style={{ color: section.meta.color }}>{line.slice(5)}</h4>;
      if (line.startsWith('### ')) return <h3 key={i} className="text-base font-bold mt-4 mb-2 text-white">{line.slice(4)}</h3>;
      if (line.startsWith('## '))  return <h2 key={i} className="text-lg font-bold mt-4 mb-2 text-white">{line.slice(3)}</h2>;
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return <li key={i} className="ml-4 text-sm text-gray-300 mb-1 list-disc">{line.slice(2)}</li>;
      }
      if (/^\d+\.\s/.test(line)) {
        return <li key={i} className="ml-4 text-sm text-gray-300 mb-1 list-decimal">{line.replace(/^\d+\.\s/, '')}</li>;
      }
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={i} className="font-semibold text-white mt-2">{line.slice(2, -2)}</p>;
      }
      if (line.trim() === '') return <div key={i} className="h-2" />;
      return <p key={i} className="text-sm text-gray-300 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div
      className="rounded-xl border overflow-hidden transition-all duration-300"
      style={{
        borderColor: expanded ? `${section.meta.color}40` : 'rgba(255,255,255,0.06)',
        background: expanded ? `${section.meta.color}08` : 'rgba(255,255,255,0.02)',
      }}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 p-5 text-left hover:bg-white/5 transition-colors"
      >
        <span className="text-2xl">{section.meta.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {section.number && (
              <span className="text-xs font-mono px-2 py-0.5 rounded-full"
                style={{ background: `${section.meta.color}20`, color: section.meta.color }}>
                §{section.number}
              </span>
            )}
            <span className="font-semibold text-white text-sm truncate">{section.title}</span>
          </div>
          {!expanded && (
            <p className="text-xs text-gray-500 mt-0.5 truncate">{section.content.substring(0, 80)}...</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {expanded && (
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-md hover:bg-white/10 transition-colors"
              title="Copy section"
            >
              {copied
                ? <Check className="w-4 h-4 text-green-400" />
                : <Copy className="w-4 h-4 text-gray-400" />}
            </button>
          )}
          {expanded
            ? <ChevronUp className="w-4 h-4 text-gray-400" />
            : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {/* Content */}
      {expanded && (
        <div className="px-5 pb-5 border-t border-white/5">
          <div className="mt-4 space-y-0.5">
            {renderContent(section.content)}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export function Dashboard() {
  const { currentBlueprint, setCurrentBlueprint } = useBlueprintStore();
  const [copiedAll, setCopiedAll] = useState(false);

  const sections = useMemo(() => {
    if (!currentBlueprint) return [];
    return parseSections(currentBlueprint.master_prompt);
  }, [currentBlueprint]);

  if (!currentBlueprint) return null;

  const handleCopyAll = () => {
    navigator.clipboard.writeText(currentBlueprint.master_prompt);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  const handleDownload = () => {
    const blob = new Blob([currentBlueprint.master_prompt], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `master-prompt-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-10 pb-20 transition-all">

      {/* Top bar */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
            <h2 className="text-xl font-bold text-white truncate">{currentBlueprint.title}</h2>
          </div>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" />
            {sections.length} sections generated · {currentBlueprint.master_prompt.split(' ').length.toLocaleString()} words
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-white border border-white/10 hover:border-white/20 transition-colors"
          >
            <Download className="w-4 h-4" /> .md
          </button>
          <button
            onClick={handleCopyAll}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
          >
            {copiedAll ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedAll ? 'Copied!' : 'Copy All'}
          </button>
          <button
            onClick={() => setCurrentBlueprint(null)}
            className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white border border-white/10 hover:border-white/20 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> New
          </button>
        </div>
      </div>

      {/* Original idea pill */}
      <div className="mb-6 px-4 py-3 rounded-xl bg-white/3 border border-white/8 text-sm text-gray-400">
        <span className="text-gray-600 mr-2">Your idea:</span>
        <span className="text-gray-300">{currentBlueprint.idea}</span>
      </div>

      {/* Section cards */}
      <div className="space-y-3">
        {sections.map((section, i) => (
          <SectionCard key={i} section={section} index={i} />
        ))}
      </div>

    </div>
  );
}
