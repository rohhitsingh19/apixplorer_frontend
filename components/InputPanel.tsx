'use client';

import { useState } from 'react';
import { ExplorePayload } from '../lib/api';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface InputPanelProps {
  onSubmit: (data: ExplorePayload) => void;
  loading: boolean;
}

const CURL_PLACEHOLDER = `curl 'https://www.googleapis.com/customsearch/v1?q=Apple+Inc&key=...' \\
  -H 'Accept: application/json'`;

const JSON_PLACEHOLDER = `{
  "items": [
    {
      "title": "Apple Inc.",
      "link": "https://www.apple.com",
      "snippet": "Discover the innovative world..."
    }
  ]
}`;

export function InputPanel({ onSubmit, loading }: InputPanelProps) {
  const [tab, setTab] = useState<'curl' | 'json'>('curl');
  const [curl, setCurl] = useState('');
  const [json, setJson] = useState('');
  const [query, setQuery] = useState('');


  function handleSubmit() {
    if (!query.trim()) return alert('Describe what you want to find');
    if (tab === 'curl' && !curl.trim()) return alert('Paste a curl command');
    if (tab === 'json' && !json.trim()) return alert('Paste a JSON response');

    onSubmit({
      curl: tab === 'curl' ? curl : undefined,
      json: tab === 'json' ? json : undefined,
      query,
    });
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSubmit();
  }

  return (
    <Card className="border-border bg-bg2 overflow-hidden flex flex-col rounded-xl">
      {/* Panel header */}
      <CardHeader className="flex flex-row items-center gap-2.5 px-5 py-3.5 border-b border-border bg-bg3 space-y-0">
        <span className="w-2 h-2 rounded-full bg-accent" />
        <CardTitle className="font-mono text-[10px] tracking-[0.12em] uppercase text-muted2 font-medium">
          Input
        </CardTitle>
      </CardHeader>

      <CardContent className="p-5 flex flex-col gap-4">


        {/* ── Tabs ── */}
        <Tabs value={tab} onValueChange={(v) => setTab(v as 'curl' | 'json')} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-bg3 border border-border p-1 rounded-lg">
            <TabsTrigger value="curl" className="font-mono text-[11px] font-medium tracking-[0.05em] text-text data-[state=active]:bg-bg data-[state=active]:text-accent data-[state=active]:shadow-black/40">
              $ curl
            </TabsTrigger>
            <TabsTrigger value="json" className="font-mono text-[11px] font-medium tracking-[0.05em] text-text data-[state=active]:bg-bg data-[state=active]:text-accent data-[state=active]:shadow-black/40">
              {'{ } json'}
            </TabsTrigger>
          </TabsList>

          <div className="mt-4">
            <label className="block font-mono text-[10px] tracking-[0.12em] uppercase text-muted mb-1.5">
              {tab === 'curl' ? 'curl command' : 'raw JSON response'}
            </label>
            <Textarea
              rows={9}
              className="w-full bg-bg3 border border-border rounded-lg px-3.5 py-3 font-mono text-[12px] text-text placeholder:text-muted focus-visible:ring-1 focus-visible:ring-accent/30 transition-colors resize-y leading-relaxed"
              value={tab === 'curl' ? curl : json}
              onChange={(e) => tab === 'curl' ? setCurl(e.target.value) : setJson(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={tab === 'curl' ? CURL_PLACEHOLDER : JSON_PLACEHOLDER}
              spellCheck={false}
            />
          </div>
        </Tabs>

        {/* ── Query ── */}
        <div>
          <label className="block font-mono text-[10px] tracking-[0.12em] uppercase text-muted mb-1.5">
            What do you want to find?
          </label>
          <Input
            type="text"
            className="w-full bg-bg3 border border-border rounded-lg px-3.5 py-5 font-mono text-[13px] text-text placeholder:text-muted focus-visible:ring-1 focus-visible:ring-accent/30 transition-colors"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="I want the company website URL"
          />
        </div>



        {/* ── Submit ── */}
        <Button
          onClick={handleSubmit}
          disabled={loading}
          className={`w-full py-6 rounded-lg font-sans font-bold text-[14px] flex items-center justify-center gap-2.5 transition-all duration-200 ${loading
            ? 'bg-accent/50 text-bg cursor-not-allowed hover:bg-accent/50'
            : 'bg-accent text-bg hover:bg-accent/90 active:scale-[0.99] glow-accent-sm'
            }`}
        >
          {loading ? (
            <>
              <span
                className="inline-block w-3.5 h-3.5 rounded-full border-2 border-bg/30 border-t-bg"
                style={{ animation: 'spin 0.7s linear infinite' }}
              />
              Analyzing...
            </>
          ) : (
            'Explore →'
          )}
        </Button>

        <p className="font-mono text-[10px] text-muted text-center mt-1">
          ⌘ + Enter to submit
        </p>
      </CardContent>
    </Card>
  );
}
