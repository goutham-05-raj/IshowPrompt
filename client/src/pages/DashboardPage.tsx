import React, { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBlueprintStore } from '../store/useBlueprintStore';
import { ArchFlow, parseSections, StatsBar, SectionCard } from '../components/Shared';

export default function DashboardPage() {
  const { currentBlueprint } = useBlueprintStore();
  const navigate = useNavigate();
  const [copiedAll, setCopiedAll] = useState(false);

  // If no blueprint is found in memory, send them back to the generator
  if (!currentBlueprint) {
    navigate('/');
    return null;
  }

  const sections = currentBlueprint.master_prompt ? parseSections(currentBlueprint.master_prompt) : [];
  const wordCount = currentBlueprint.master_prompt ? currentBlueprint.master_prompt.split(/\s+/).filter(Boolean).length : 0;

  const copyAll = useCallback(() => {
    if (!currentBlueprint.master_prompt) return;
    const copy = () => { setCopiedAll(true); setTimeout(() => setCopiedAll(false), 2500); };
    navigator.clipboard.writeText(currentBlueprint.master_prompt).then(copy).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = currentBlueprint.master_prompt; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta); copy();
    });
  }, [currentBlueprint.master_prompt]);

  const downloadMd = () => {
    const blob = new Blob([currentBlueprint.master_prompt], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `master-prompt-${Date.now()}.md`;
    a.click();
  };

  return (
    <div style={{ width: '100%', maxWidth: '900px', margin: '0 auto', padding: '2.5rem 1rem 5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Toolbar */}
      <div style={{ width: '100%', maxWidth: '700px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <button onClick={() => { navigate('/'); }} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#9ca3af', cursor: 'pointer', fontSize: '0.875rem' }}>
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

      <StatsBar sections={sections} wordCount={wordCount} idea={currentBlueprint.idea || ''} />

      <div style={{ width: '100%', maxWidth: '700px', marginBottom: '2rem', padding: '1.25rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px' }}>
        <div style={{ fontSize: '0.75rem', color: '#4b5563', marginBottom: '1rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Generation Pipeline</div>
        <ArchFlow />
      </div>

      <div style={{ width: '100%', maxWidth: '700px', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
        {sections.map((s, i) => <SectionCard key={i} s={s} idx={i} />)}
      </div>
    </div>
  );
}
