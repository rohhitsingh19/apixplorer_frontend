'use client';

import { useState } from 'react';
import { InputPanel }              from '@/components/InputPanel';
import { ResultPanel }             from '@/components/ResultPanel';
import { exploreApi, ExplorePayload, ExploreResult } from '@/lib/api';

export default function Home() {
  const [result,  setResult]  = useState<ExploreResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  async function handleSubmit(payload: ExplorePayload) {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await exploreApi(payload);
      setResult(res);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-bg">
      {/* Grain overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-30 noise-overlay"
        aria-hidden="true"
      />

      {/* Subtle radial glow at top */}
      <div
        className="fixed inset-x-0 top-0 h-[420px] pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 40% at 50% -5%, rgba(0,217,163,0.06) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1120px] mx-auto px-6 pb-16">

        {/* ── Header ── */}
        <header className="flex items-end justify-between py-8 border-b border-border mb-8">
          <div>
            <p className="font-mono text-[10px] text-accent tracking-[0.18em] uppercase mb-1.5">
              // dev tool
            </p>
            <h1 className="font-sans font-extrabold text-[28px] tracking-tight leading-none text-text">
              API<span className="text-accent">xplorer</span>
            </h1>
          </div>

          <div className="text-right font-mono text-[11px] text-muted leading-relaxed hidden sm:block">
            paste curl → ask in plain english
            <br />
            get the exact field + code snippet
          </div>
        </header>

        {/* ── Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <InputPanel onSubmit={handleSubmit} loading={loading} />
          <ResultPanel result={result} loading={loading} error={error} />
        </div>

        {/* ── Footer ── */}
        <footer className="mt-8 pt-5 border-t border-border font-mono text-[11px] text-muted text-center leading-relaxed">
          Nothing is stored.{' '}
          <span className="text-muted2">
            API keys, URLs, and JSON are processed in memory and gone when the
            request ends.
          </span>
        </footer>
      </div>

      {/* Spin keyframe needed for loading spinner */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
