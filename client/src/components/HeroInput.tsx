import React, { useState } from 'react';
import { useBlueprintStore } from '../store/useBlueprintStore';
import { Loader2, Zap } from 'lucide-react';

export function HeroInput() {
  const [idea, setIdea] = useState('');
  const [constraints, setConstraints] = useState('');
  const { setIsLoading, isLoading, setCurrentBlueprint } = useBlueprintStore();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/generate-blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea, constraints })
      });
      
      if (!response.ok) {
        let errMsg = 'Failed to generate blueprint';
        try {
          const errData = await response.json();
          if (errData.details) {
            errMsg = `${errData.error || 'Error'}: ${errData.details}`;
          } else if (errData.error) {
            errMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }
      
      const data = await response.json();
      setCurrentBlueprint(data);
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'Error generating blueprint');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto mt-20 p-8 glass-panel rounded-2xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          Turn your idea into a <span className="text-indigo-500">Master Prompt</span>.
        </h1>
        <p className="text-lg text-gray-400">
          Describe your app idea and we'll generate an exhaustive 15-section production-grade prompt — paste it into Claude, ChatGPT, or Cursor to build it right.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="space-y-6">
        <div>
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="e.g. An app where gym trainers can assign workout plans to clients..."
            className="w-full h-32 p-4 rounded-xl glass-input text-white placeholder-gray-500 resize-none text-lg"
            required
          />
        </div>
        
        <div>
          <input
            type="text"
            value={constraints}
            onChange={(e) => setConstraints(e.target.value)}
            placeholder="Optional constraints (e.g. Must use free tier tools, Python preferred)"
            className="w-full p-3 rounded-lg glass-input text-sm text-gray-300 placeholder-gray-600"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !idea.trim()}
          className="w-full py-4 rounded-xl glass-button text-indigo-400 font-semibold text-lg flex items-center justify-center gap-2 hover:text-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 className="animate-spin w-6 h-6" />
          ) : (
            <>
              <Zap className="w-6 h-6" /> Generate Master Prompt
            </>
          )}
        </button>
      </form>
    </div>
  );
}
