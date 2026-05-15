'use client';

import { useState } from 'react';
import { ExploreResult } from '../lib/api';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ResultPanelProps {
  result: ExploreResult | null;
  loading: boolean;
  error: string | null;
}

// ─── Small reusable pieces ────────────────────────────────────────────────────

function SectionHeader({ label }: { label: string }) {
  return (
    <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-muted">
      {label}
    </p>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={copy}
      className="shrink-0 h-7 px-2.5 py-1 border-border2 font-mono text-[10px] text-muted2 hover:text-text hover:border-muted transition-all whitespace-nowrap"
    >
      {copied ? '✓ copied' : label}
    </Button>
  );
}

function Divider() {
  return <div className="h-px bg-border" />;
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function LoadingState() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <span
          className="w-5 h-5 rounded-full border-2 border-border border-t-accent shrink-0"
          style={{ animation: 'spin 0.7s linear infinite' }}
        />
        <span className="font-mono text-[11px] text-muted tracking-wide">
          Calling API and analyzing with LLM…
        </span>
      </div>

      {/* Skeleton sections */}
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-20 bg-bg4" />
        <Skeleton className="h-4 w-full bg-bg4" />
        <Skeleton className="h-4 w-5/6 bg-bg4" />
        <Skeleton className="h-4 w-4/6 bg-bg4" />
      </div>
      <Divider />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-24 bg-bg4" />
        <Skeleton className="h-16 w-full bg-bg4" />
      </div>
      <Divider />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-28 bg-bg4" />
        <Skeleton className="h-24 w-full bg-bg4" />
      </div>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 px-6 text-center">
      <div className="w-12 h-12 rounded-xl bg-bg3 border border-border flex items-center justify-center text-2xl select-none">
        ⌖
      </div>
      <p className="font-mono text-[12px] text-muted leading-relaxed">
        Paste a raw JSON response
        <br />
        describe what you need
        <br />
        get the exact field path + code
      </p>
    </div>
  );
}

// ─── Error state ──────────────────────────────────────────────────────────────

function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-lg bg-red/[0.06] border border-red/20 p-4 font-mono text-[12px] text-red leading-relaxed">
      {message}
    </div>
  );
}

// ─── Type badge ───────────────────────────────────────────────────────────────

const TYPE_COLORS: Record<string, string> = {
  string: 'text-green bg-green/10 border-green/20',
  number: 'text-blue bg-blue/10 border-blue/20',
  boolean: 'text-purple bg-purple/10 border-purple/20',
  object: 'text-accent bg-accent/10 border-accent/20',
  array: 'text-accent bg-accent/10 border-accent/20',
};

function TypeBadge({ type }: { type: string }) {
  const cls = TYPE_COLORS[type.toLowerCase()] ?? 'text-muted2 bg-bg4 border-border2';
  return (
    <Badge
      variant="outline"
      className={`shrink-0 font-mono text-[10px] px-2 py-0 rounded font-normal ${cls}`}
    >
      {type}
    </Badge>
  );
}

// ─── Main result view ─────────────────────────────────────────────────────────

function ResultView({ result }: { result: ExploreResult }) {
  return (
    <div className="flex flex-col gap-5">
      {/* Summary */}
      <div className="flex flex-col gap-2.5 animate-slide-up result-section">
        <SectionHeader label="Summary" />
        <p className="text-[14px] text-text font-sans leading-relaxed">
          {typeof result.summary === 'object' ? JSON.stringify(result.summary) : String(result.summary)}
        </p>
      </div>

      {result.targetField && (
        <>
          <Divider />
          <div className="flex flex-col gap-2.5 animate-slide-up result-section">
            <SectionHeader label="Answer — what you want" />
            <div className="rounded-lg border border-border bg-bg3 p-4 flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <p className="font-mono text-[14px] text-green font-medium break-all mb-1.5">
                  {result.targetField.path}
                </p>
                <p className="font-sans text-[13px] text-muted2 leading-relaxed mb-2">
                  {result.targetField.explanation}
                </p>
                {result.targetField.value && (
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-muted uppercase tracking-wider">
                      value:
                    </span>
                    <span className="font-mono text-[11px] text-muted2 break-all">
                      {String(result.targetField.value)}
                    </span>
                  </div>
                )}
              </div>
              <CopyButton text={result.targetField.path} label="copy path" />
            </div>
          </div>
        </>
      )}

      {result.codeSnippet && (
        <>
          <Divider />
          <div className="flex flex-col gap-2.5 animate-slide-up result-section">
            <SectionHeader label="Code snippet" />
            <div className="rounded-lg border border-border bg-bg3 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                <span className="font-mono text-[10px] text-muted">typescript</span>
                <CopyButton text={result.codeSnippet} label="copy code" />
              </div>
              <pre className="px-4 py-3.5 font-mono text-[12px] text-text leading-relaxed overflow-x-auto whitespace-pre">
                {typeof result.codeSnippet === 'object' ? JSON.stringify(result.codeSnippet, null, 2) : String(result.codeSnippet)}
              </pre>
            </div>
          </div>
        </>
      )}

      <Divider />

      {/* Field map */}
      <div className="flex flex-col gap-2.5 animate-slide-up result-section">
        <SectionHeader label={`Field map — ${result.fieldMap.length} ${result.mode === 'explain' ? 'fields' : 'useful fields'}`} />
        <div className="flex flex-col gap-1.5">
          {result.fieldMap.map((field, i) => (
            <div
              key={i}
              className="rounded-md border border-border bg-bg3 px-3.5 py-2.5 flex items-start gap-2.5 group hover:border-border2 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="font-mono text-[11px] text-blue mb-1 break-all">
                  {field.path}
                </p>
                <p className="font-sans text-[12px] text-muted2 leading-relaxed">
                  {field.description}
                </p>
                {field.example && (
                  <p className="font-mono text-[10px] text-muted mt-1.5 break-all border-l-2 border-border pl-2 py-0.5 bg-bg/50 rounded-r-sm">
                    {typeof field.example === 'object' ? JSON.stringify(field.example) : String(field.example)}
                  </p>
                )}
              </div>
              <TypeBadge type={field.type} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Root export ──────────────────────────────────────────────────────────────

export function ResultPanel({ result, loading, error }: ResultPanelProps) {
  const dotColor = loading
    ? 'bg-accent animate-pulse'
    : error
      ? 'bg-red'
      : result
        ? 'bg-green'
        : 'bg-muted';

  const headerLabel = loading
    ? 'Analyzing...'
    : error
      ? 'Error'
      : result
        ? `Result ${result.rateLimit ? `(${result.rateLimit.limit - result.rateLimit.remaining} / ${result.rateLimit.limit} requests used)` : ''}`
        : 'Result';

  return (
    <Card className="border-border bg-bg2 overflow-hidden flex flex-col rounded-xl">
      {/* Panel header */}
      <CardHeader className="flex flex-row items-center gap-2.5 px-5 py-3.5 border-b border-border bg-bg3 space-y-0">
        <span className={`w-2 h-2 rounded-full ${dotColor}`} />
        <CardTitle className="font-mono text-[10px] tracking-[0.12em] uppercase text-muted2 font-medium">
          {headerLabel}
        </CardTitle>
      </CardHeader>

      <CardContent className="p-5">
        {loading && <LoadingState />}
        {!loading && error && <ErrorState message={error} />}
        {!loading && !error && !result && <EmptyState />}
        {!loading && !error && result && <ResultView result={result} />}
      </CardContent>
    </Card>
  );
}
