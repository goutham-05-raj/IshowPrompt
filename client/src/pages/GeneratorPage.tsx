import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArchFlow, S } from '../components/Shared';
import { useBlueprintStore } from '../store/useBlueprintStore';

export default function GeneratorPage() {
  const [idea, setIdea] = useState('');
  const [constraints, setConstraints] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setCurrentBlueprint } = useBlueprintStore();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;
    setLoading(true); setError('');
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
      
      // Navigate to the Dashboard Page and pass the current blueprint
      setCurrentBlueprint({
        ...data,
        idea,
        master_prompt: data.master_prompt || JSON.stringify(data, null, 2)
      });
      navigate('/dashboard');

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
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
    </>
  );
}
