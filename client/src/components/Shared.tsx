import React, { useState } from 'react';

/* ─── Types ─────────────────────────────────────────────────────────────── */
export interface Section { number: string; title: string; content: string; icon: string; color: string; }

/* ─── Section metadata ───────────────────────────────────────────────────── */
const META: [string, string, string][] = [
  ['ROLE',        '🎭', '#a78bfa'],
  ['OBJECTIVE',   '🎯', '#60a5fa'],
  ['THINKING',    '🧠', '#34d399'],
  ['UX',          '🎨', '#f472b6'],
  ['DESIGN',      '🎨', '#f472b6'],
  ['USER ROLES',  '👥', '#fb923c'],
  ['PERMISSION',  '🔐', '#fb923c'],
  ['FEATURE',     '✨', '#facc15'],
  ['DATABASE',    '🗄️',  '#2dd4bf'],
  ['API',         '🔌', '#818cf8'],
  ['TECH STACK',  '⚙️',  '#94a3b8'],
  ['SECURITY',    '🛡️',  '#f87171'],
  ['PERFORMANCE', '⚡', '#fbbf24'],
  ['SCALING',     '📈', '#fbbf24'],
  ['AI',          '🤖', '#c084fc'],
  ['ML',          '🤖', '#c084fc'],
  ['TESTING',     '🧪', '#4ade80'],
  ['DEPLOYMENT',  '🚀', '#38bdf8'],
  ['CI',          '🔄', '#38bdf8'],
  ['CONSTRAINT',  '📋', '#e2e8f0'],
];

function getMeta(title: string): { icon: string; color: string } {
  const u = title.toUpperCase();
  for (const [k, icon, color] of META) if (u.includes(k)) return { icon, color };
  return { icon: '📌', color: '#94a3b8' };
}

export function parseSections(text: string): Section[] {
  const re = /(?:^|\n)#{1,3}\s*(\d+)\.\s+([^\n]+)\n([\s\S]*?)(?=\n#{1,3}\s*\d+\.|$)/g;
  const out: Section[] = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    const content = m[3].trim();
    if (content) {
      const title = m[2].trim();
      const { icon, color } = getMeta(title);
      out.push({ number: m[1], title, content, icon, color });
    }
  }
  if (!out.length) out.push({ number: '', title: 'Master Prompt', content: text, icon: '📄', color: '#94a3b8' });
  return out;
}

/* ─── Styles ─────────────────────────────────────────────────────────────── */
export const S = {
  page: {
    minHeight: '100vh',
    background: 'transparent',
    color: '#fff',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif",
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
  },
  nav: {
    width: '100%',
    maxWidth: '900px',
    padding: '1.5rem 1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', textDecoration: 'none', color: '#fff' },
  badge: {
    fontSize: '0.7rem', fontWeight: 600, padding: '0.25rem 0.6rem',
    background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: '99px', color: '#818cf8',
  },
  hero: {
    width: '100%', maxWidth: '900px',
    padding: '5rem 1rem 3rem',
    display: 'flex', flexDirection: 'column' as const, alignItems: 'center',
    textAlign: 'center' as const,
  },
  h1: {
    fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
    fontWeight: 800, lineHeight: 1.1,
    letterSpacing: '-0.03em', marginBottom: '1.25rem',
  },
  gradient: {
    background: 'linear-gradient(135deg, #6366f1 0%, #a78bfa 50%, #60a5fa 100%)',
    WebkitBackgroundClip: 'text' as const,
    WebkitTextFillColor: 'transparent' as const,
  },
  sub: { fontSize: '1.1rem', color: '#f3f4f6', fontWeight: 500, maxWidth: '540px', lineHeight: 1.6, marginBottom: '3rem' },
  form: { width: '100%', maxWidth: '700px', display: 'flex', flexDirection: 'column' as const, gap: '0.875rem' },
  textarea: {
    width: '100%', padding: '1rem 1.25rem',
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '14px', color: '#fff', fontSize: '1rem',
    resize: 'vertical' as const, outline: 'none', boxSizing: 'border-box' as const,
    lineHeight: 1.6, fontFamily: 'inherit',
  },
  btn: (loading: boolean) => ({
    padding: '0.9rem 2rem', fontSize: '1rem', fontWeight: 700,
    background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    border: 'none', borderRadius: '12px', color: '#fff',
    cursor: loading ? 'not-allowed' : 'pointer',
    boxShadow: loading ? 'none' : '0 0 30px rgba(99,102,241,0.35)',
    transition: 'all 0.2s', letterSpacing: '0.01em',
  }),
  error: {
    marginTop: '1rem', padding: '1rem 1.25rem',
    background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
    borderRadius: '12px', color: '#fca5a5', fontSize: '0.9rem',
  },
};

/* ─── Architecture Flow ──────────────────────────────────────────────────── */
function ArchNode({ n }: { n: { label: string; icon: string; color: string } }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div 
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}
    >
      <div style={{
        width: '64px', height: '64px', borderRadius: '16px',
        background: hovered ? `${n.color}50` : `${n.color}18`, 
        border: `2px solid ${hovered ? n.color : `${n.color}40`}`,
        boxShadow: hovered ? `0 0 35px ${n.color}90, inset 0 0 10px ${n.color}40` : 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.5rem', flexShrink: 0,
        transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        transform: hovered ? 'translateY(-6px) scale(1.15)' : 'none'
      }}>{n.icon}</div>
      <span style={{ 
        fontSize: '0.65rem', 
        color: hovered ? '#ffffff' : '#6b7280', 
        fontWeight: hovered ? 800 : 400,
        textShadow: hovered ? `0 0 10px ${n.color}80` : 'none',
        textAlign: 'center', maxWidth: '72px', lineHeight: 1.3,
        transition: 'all 0.2s'
      }}>{n.label}</span>
    </div>
  );
}

export function ArchFlow() {
  const nodes = [
    { label: 'User Idea', icon: '💡', color: '#6366f1' },
    { label: 'IShowPrompt AI', icon: '🤖', color: '#8b5cf6' },
    { label: 'Pass 1: Outline', icon: '📋', color: '#a78bfa' },
    { label: 'Pass 2: Full Prompt', icon: '📝', color: '#60a5fa' },
    { label: 'Master Prompt', icon: '🚀', color: '#34d399' },
    { label: 'AI Coding Tool', icon: '⚡', color: '#facc15' },
  ];
  return (
    <div style={{ width: '100%', maxWidth: '700px', margin: '0 auto 2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '0' }}>
        {nodes.map((n, i) => (
          <React.Fragment key={i}>
            <ArchNode n={n} />
            {i < nodes.length - 1 && (
              <div style={{ color: '#374151', fontSize: '1.2rem', margin: '0 0.25rem', paddingBottom: '1.2rem' }}>→</div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/* ─── Stats bar ──────────────────────────────────────────────────────────── */
export function StatsBar({ sections, wordCount, idea }: { sections: Section[]; wordCount: number; idea: string }) {
  return (
    <div style={{
      width: '100%', maxWidth: '700px',
      padding: '1rem 1.5rem',
      background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)',
      borderRadius: '14px', marginBottom: '1.5rem',
      display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center',
    }}>
      <div>
        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#a78bfa' }}>{sections.length}</div>
        <div style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: '0.1rem' }}>Sections</div>
      </div>
      <div>
        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#60a5fa' }}>{wordCount.toLocaleString()}</div>
        <div style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: '0.1rem' }}>Words</div>
      </div>
      <div>
        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#34d399' }}>15</div>
        <div style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: '0.1rem' }}>Dimensions</div>
      </div>
      <div style={{ flex: 1, minWidth: '180px' }}>
        <div style={{ fontSize: '0.75rem', color: '#4b5563', marginBottom: '0.25rem' }}>Generated for</div>
        <div style={{ fontSize: '0.85rem', color: '#d1d5db', fontStyle: 'italic', lineHeight: 1.3 }}>
          "{idea.length > 80 ? idea.substring(0, 80) + '...' : idea}"
        </div>
      </div>
    </div>
  );
}

/* ─── Section card ───────────────────────────────────────────────────────── */
export function SectionCard({ s, idx }: { s: Section; idx: number }) {
  const [open, setOpen] = useState(idx === 0);
  const [copied, setCopied] = useState(false);

  const copy = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      navigator.clipboard.writeText(s.content).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
    } catch {
      const ta = document.createElement('textarea');
      ta.value = s.content; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div style={{
      borderRadius: '14px',
      border: `1px solid ${open ? s.color + '30' : 'rgba(255,255,255,0.06)'}`,
      background: open ? s.color + '08' : 'rgba(255,255,255,0.02)',
      overflow: 'hidden', transition: 'all 0.2s',
    }}>
      {/* Header */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: '0.875rem',
          padding: '1rem 1.25rem', background: 'none', border: 'none',
          color: '#fff', cursor: 'pointer', textAlign: 'left',
        }}
      >
        <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>{s.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {s.number && (
              <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', borderRadius: '99px', background: s.color + '20', color: s.color, fontWeight: 700 }}>
                §{s.number}
              </span>
            )}
            <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{s.title}</span>
          </div>
          {!open && <p style={{ fontSize: '0.75rem', color: '#4b5563', marginTop: '0.2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.content.substring(0, 90)}...</p>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          {open && (
            <button onClick={copy} style={{ padding: '0.35rem 0.7rem', borderRadius: '8px', background: copied ? 'rgba(34,197,94,0.15)' : 'rgba(255,255,255,0.06)', border: `1px solid ${copied ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.1)'}`, color: copied ? '#86efac' : '#9ca3af', cursor: 'pointer', fontSize: '0.75rem' }}>
              {copied ? '✅' : '📋'}
            </button>
          )}
          <span style={{ color: '#4b5563', fontSize: '0.8rem' }}>{open ? '▲' : '▼'}</span>
        </div>
      </button>

      {/* Body */}
      {open && (
        <div style={{ padding: '0 1.25rem 1.25rem', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ paddingTop: '1rem' }}>
            {s.content.split('\n').map((line, i) => {
              if (!line.trim()) return <div key={i} style={{ height: '0.5rem' }} />;
              if (line.startsWith('#### ')) return <h4 key={i} style={{ color: s.color, fontSize: '1.1rem', fontWeight: 700, margin: '1rem 0 0.5rem' }}>{line.slice(5)}</h4>;
              if (line.startsWith('### ')) return <h3 key={i} style={{ color: '#e5e7eb', fontSize: '1.25rem', fontWeight: 700, margin: '1.2rem 0 0.5rem' }}>{line.slice(4)}</h3>;
              if (line.startsWith('## '))  return <h2 key={i} style={{ color: '#f9fafb', fontSize: '1.4rem', fontWeight: 700, margin: '1.2rem 0 0.5rem' }}>{line.slice(3)}</h2>;
              if (line.startsWith('- ') || line.startsWith('* ')) return <div key={i} style={{ display: 'flex', gap: '0.6rem', margin: '0.35rem 0' }}><span style={{ color: s.color, flexShrink: 0, fontSize: '1.1rem' }}>•</span><span style={{ fontSize: '1.1rem', color: '#d1d5db', lineHeight: 1.6 }}>{line.slice(2)}</span></div>;
              if (/^\d+\.\s/.test(line)) return <div key={i} style={{ display: 'flex', gap: '0.6rem', margin: '0.35rem 0' }}><span style={{ color: s.color, flexShrink: 0, minWidth: '1rem', fontSize: '1.1rem' }}>{line.match(/^\d+/)?.[0]}.</span><span style={{ fontSize: '1.1rem', color: '#d1d5db', lineHeight: 1.6 }}>{line.replace(/^\d+\.\s/, '')}</span></div>;
              if (line.startsWith('**') && line.endsWith('**')) return <p key={i} style={{ fontWeight: 700, color: '#f9fafb', margin: '0.75rem 0 0.35rem', fontSize: '1.1rem' }}>{line.slice(2, -2)}</p>;
              return <p key={i} style={{ fontSize: '1.1rem', color: '#9ca3af', lineHeight: 1.7, margin: '0.35rem 0' }}>{line}</p>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
