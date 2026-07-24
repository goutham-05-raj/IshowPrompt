import React, { useState, useCallback } from 'react';
import { ArchFlow, S, parseSections, StatsBar, SectionCard } from '../components/Shared';

export default function GeneratorPage() {
  const [idea, setIdea] = useState('');
  const [constraints, setConstraints] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [resultIdea, setResultIdea] = useState('');
  const [error, setError] = useState('');
  const [copiedAll, setCopiedAll] = useState(false);

  const sections = result ? parseSections(result) : [];
  const wordCount = result ? result.split(/\s+/).filter(Boolean).length : 0;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;
    setLoading(true); setError(''); setResult(''); setResultIdea('');
    try {
      const res = await fetch('/api/generate-blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea, constraints }),
      });
      
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error(`Server returned non-JSON response (Status: ${res.status}):\n${text.substring(0, 500)}...`);
      }

      if (!res.ok) throw new Error(data.details || data.error || 'Generation failed');
      setResult(data.master_prompt || JSON.stringify(data, null, 2));
      setResultIdea(idea);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyAll = useCallback(() => {
    if (!result) return;
    const copy = () => { setCopiedAll(true); setTimeout(() => setCopiedAll(false), 2500); };
    navigator.clipboard.writeText(result).then(copy).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = result; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta); copy();
    });
  }, [result]);

  const downloadMd = () => {
    const blob = new Blob([result], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `master-prompt-${Date.now()}.md`;
    a.click();
  };

  return (
    <>
      {/* Hero */}
      {!result && (
        <div style={S.hero}>
          <h1 style={S.h1}>
            Turn your idea into a<br />
            <span style={S.gradient}>production-grade prompt</span>
          </h1>
          <p style={S.sub}>
            Describe your app idea and get an exhaustive 15-section master prompt — paste it into Claude, Cursor, or ChatGPT to build it right the first time.
          </p>

          <ArchFlow />

          <form onSubmit={handleGenerate} style={S.form}>
            <textarea
              value={idea}
              onChange={e => setIdea(e.target.value)}
              placeholder="e.g. A ride-sharing app for pet owners where vets can join as drivers..."
              rows={4}
              required
              style={S.textarea}
            />
            <textarea
              value={constraints}
              onChange={e => setConstraints(e.target.value)}
              placeholder="Optional Constraints (e.g., Must use React Native, Supabase, and Stripe)"
              rows={2}
              style={{ ...S.textarea, fontSize: '0.9rem', padding: '0.75rem 1.25rem' }}
            />
            <button type="submit" disabled={loading || !idea.trim()} style={S.btn(loading)}>
              {loading ? '⏳ Generating your master prompt (~15s)...' : '⚡ Generate Master Prompt'}
            </button>
          </form>

          {error && <div style={{ ...S.error, width: '100%', maxWidth: '700px', boxSizing: 'border-box' }}>❌ {error}</div>}
        </div>
      )}

      {/* Result Dashboard */}
      {result && (
        <div style={{ width: '100%', maxWidth: '900px', padding: '2.5rem 1rem 5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Toolbar */}
          <div style={{ width: '100%', maxWidth: '700px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <button onClick={() => { setResult(''); setError(''); }} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#9ca3af', cursor: 'pointer', fontSize: '0.875rem' }}>
              ← New Prompt
            </button>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={downloadMd} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#9ca3af', cursor: 'pointer', fontSize: '0.875rem' }}>
                ⬇ .md
              </button>
              <button onClick={copyAll} style={{ padding: '0.5rem 1.25rem', background: copiedAll ? 'rgba(34,197,94,0.15)' : 'rgba(99,102,241,0.15)', border: `1px solid ${copiedAll ? 'rgba(34,197,94,0.35)' : 'rgba(99,102,241,0.35)'}`, borderRadius: '8px', color: copiedAll ? '#86efac' : '#a5b4fc', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600, transition: 'all 0.2s' }}>
                {copiedAll ? '✅ Copied!' : '📋 Copy All'}
              </button>
            </div>
          </div>

          <StatsBar sections={sections} wordCount={wordCount} idea={resultIdea} />

          <div style={{ width: '100%', maxWidth: '700px', marginBottom: '2rem', padding: '1.25rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px' }}>
            <div style={{ fontSize: '0.75rem', color: '#4b5563', marginBottom: '1rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Generation Pipeline</div>
            <ArchFlow />
          </div>

          <div style={{ width: '100%', maxWidth: '700px', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {sections.map((s, i) => <SectionCard key={i} s={s} idx={i} />)}
          </div>
        </div>
      )}
    </>
  );
}
