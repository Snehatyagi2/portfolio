import React from 'react';
import { ShieldCheck, Cpu, Search, GitBranch, Activity, Lock, Sparkles, Zap } from 'lucide-react';

export const ProjectCardVisual: React.FC<{
  type: 'nexus' | 'vector' | 'policy' | 'edge';
  compact?: boolean;
}> = ({ type, compact = false }) => {
  if (type === 'nexus') {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#F7E8DF] via-[#EFE5DC] to-[#E2DBD5] p-6 sm:p-10 ${
          compact ? 'min-h-[260px]' : 'min-h-[340px] sm:min-h-[420px]'
        } flex items-center justify-center`}
      >
        {/* Subtle inner dashboard mockup mirroring brandon.wtf crisp product cards */}
        <div className="w-full max-w-[780px] overflow-hidden rounded-xl border border-black/10 bg-[#0D0F12] text-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-red-400" />
              AUDIOTRUTH / FORENSIC ENSEMBLE V1
            </div>
            <div className="font-mono text-[10px] text-zinc-400">14 TELEMETRY SIGNALS · LIVE</div>
          </div>
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4 sm:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                  4s Sliding-Window Scan
                </span>
                <span className="rounded bg-red-500/15 px-2 py-0.5 font-mono text-[9.5px] text-red-300">
                  AI CLONE DETECTED
                </span>
              </div>
              <div className="space-y-2.5">
                {[
                  { step: '01', name: 'vocoder_cutoff()', model: '11219 Hz', lat: 'FLAG', ok: true },
                  { step: '02', name: 'hos_bicoherence()', model: '0.0040', lat: 'DECOUPLED', ok: true },
                  { step: '03', name: 'spectral_slope()', model: '-15.0 dB/oct', lat: 'STEEP', ok: true },
                  { step: '04', name: 'sha256_provenance()', model: 'HTTP 206', lat: 'VERIFIED', ok: true },
                ].map((row) => (
                  <div
                    key={row.step}
                    className="flex items-center justify-between rounded border border-white/5 bg-white/[0.025] px-3 py-2 font-mono text-[11px]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-zinc-500">{row.step}</span>
                      <span className="text-zinc-100">{row.name}</span>
                    </div>
                    <div className="hidden items-center gap-3 sm:flex">
                      <span className="text-zinc-500">{row.model}</span>
                      <span className="text-emerald-400">{row.lat}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col justify-between rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                  AI Probability
                </div>
                <div className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white">89.0%</div>
                <div className="mt-1 text-[11px] text-zinc-400">Sample 02 · Synthetic Voice</div>
              </div>
              <div className="mt-5 flex items-end gap-1.5 h-16">
                {[88, 72, 64, 52, 41, 36, 33].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-sm bg-gradient-to-t from-orange-500/70 to-amber-300/90"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'vector') {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#D7E3F0] via-[#E5EDF5] to-[#C8D7E8] p-6 sm:p-10 ${
          compact ? 'min-h-[260px]' : 'min-h-[340px] sm:min-h-[420px]'
        } flex items-center justify-center`}
      >
        <div className="w-full max-w-[780px] overflow-hidden rounded-xl border border-black/10 bg-[#0A0C10] text-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-zinc-400">
              <Search className="h-3 w-3 text-blue-400" />
              DOCUQUERY / PAGE-CITED RAG API
            </div>
            <div className="font-mono text-[10px] text-blue-400">AWS EC2 · DOCKER · K3S</div>
          </div>
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <div className="font-mono text-[10px] text-zinc-400">CITATIONS</div>
              <div className="mt-1.5 text-3xl font-semibold tracking-[-0.03em]">1-Based</div>
              <div className="mt-3 space-y-2 font-mono text-[10px]">
                <div className="flex justify-between text-zinc-400">
                  <span>TF-IDF Cosine</span>
                  <span className="text-zinc-200">Verified</span>
                </div>
                <div className="h-1 w-full rounded bg-white/10">
                  <div className="h-1 w-[84%] rounded bg-blue-400" />
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>CI Pipeline</span>
                  <span className="text-emerald-400">Passing</span>
                </div>
                <div className="h-1 w-full rounded bg-white/10">
                  <div className="h-1 w-[97%] rounded bg-emerald-400" />
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4 sm:col-span-2">
              <div className="mb-3 flex items-center justify-between font-mono text-[10px] text-zinc-400">
                <span>TRACEABLE PASSAGES</span>
                <span>PAGE NUMBER · SCORE · LATENCY</span>
              </div>
              <div className="space-y-2">
                {[
                  { id: 'p. 14', title: 'Compliance clause verified from PDF chunk', score: '0.94', tag: 'CITED' },
                  { id: 'p. 03', title: 'Revenue summary overlapping window match', score: '0.89', tag: 'SNIPPET' },
                  { id: 'p. 27', title: 'Audit appendix reference preserved', score: '0.86', tag: 'FASTAPI' },
                ].map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded border border-white/5 bg-white/[0.025] px-3 py-2 font-mono text-[11px]"
                  >
                    <div className="truncate pr-3">
                      <span className="mr-2 text-zinc-500">{d.id}</span>
                      <span className="text-zinc-100">{d.title}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="hidden rounded bg-blue-500/15 px-1.5 py-0.5 text-[9px] text-blue-300 sm:inline">
                        {d.tag}
                      </span>
                      <span className="text-emerald-400">{d.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'policy') {
    return (
      <div className="relative flex min-h-[270px] w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#0F1F1B] via-[#122620] to-[#0A1311] p-6">
        <div className="w-full max-w-[420px] rounded-xl border border-emerald-400/20 bg-[#080C0B]/90 p-5 text-white shadow-2xl">
          <div className="flex items-center justify-between font-mono text-[10px] text-emerald-300">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> GUAVA TOKEN ENGINE
            </span>
            <span>MCP 2.0</span>
          </div>
          <div className="mt-4 space-y-2.5 font-mono text-[11px]">
            <div className="flex items-center justify-between rounded border border-white/10 bg-white/[0.03] px-3 py-2">
              <span className="text-zinc-300">ASTSlicer + RepoGraph</span>
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] text-emerald-300">READ LESS</span>
            </div>
            <div className="flex items-center justify-between rounded border border-white/10 bg-white/[0.03] px-3 py-2">
              <span className="text-zinc-300">/guava compressor</span>
              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9.5px] text-amber-300">SAY LESS</span>
            </div>
            <div className="flex items-center justify-between rounded border border-white/10 bg-white/[0.03] px-3 py-2">
              <span className="text-zinc-300">router (fast/std/frontier)</span>
              <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[9.5px] text-blue-300">AUTO</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] text-zinc-400">
            <span>BPE 4-bucket profiler</span>
            <span>stdio JSON-RPC</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[270px] w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#1A1326] via-[#13101F] to-[#0A0910] p-6">
      <div className="w-full max-w-[420px] rounded-xl border border-violet-400/20 bg-[#0A0912]/90 p-5 text-white shadow-2xl">
        <div className="flex items-center justify-between font-mono text-[10px] text-violet-300">
          <span className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5" /> CODE-RED / 3-AGENT AUDIT
          </span>
          <span>MAX 3 RDS</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-center">
          {[
            { k: 'RED TEAM', v: 'Find' },
            { k: 'BLUE TEAM', v: 'Patch' },
            { k: 'MEDIATOR', v: 'Judge' },
          ].map((item) => (
            <div key={item.k} className="rounded border border-white/10 bg-white/[0.03] px-2 py-2.5">
              <div className="text-[9px] text-zinc-500">{item.k}</div>
              <div className="mt-1 text-base font-semibold text-white">{item.v}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-1.5">
          {[
            { label: 'Zero-token AST pre-filter', w: '100%', color: 'bg-violet-400' },
            { label: 'SHA-256 cached scan', w: '88%', color: 'bg-cyan-400' },
            { label: 'Fail-before / pass-after proof', w: '96%', color: 'bg-emerald-400' },
          ].map((b) => (
            <div key={b.label} className="font-mono text-[10px]">
              <div className="mb-1 flex justify-between text-zinc-400">
                <span>{b.label}</span>
                <span>{b.w}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10">
                <div className={`h-1.5 rounded-full ${b.color}`} style={{ width: b.w }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ArchitectureDiagram: React.FC<{ type?: string; title?: string }> = ({
  type = 'agents',
  title,
}) => {
  const nodesMap: Record<string, { label: string; sub: string; icon: React.ReactNode }[]> = {
    agents: [
      { label: 'Input Event', sub: 'Typed schema', icon: <Sparkles className="h-4 w-4" /> },
      { label: 'Planner DAG', sub: 'Temporal state', icon: <GitBranch className="h-4 w-4" /> },
      { label: 'Tool Sandbox', sub: 'Idempotent RPC', icon: <Lock className="h-4 w-4" /> },
      { label: 'Eval Verifier', sub: 'Rubric κ=0.86', icon: <Activity className="h-4 w-4" /> },
    ],
    rag: [
      { label: 'Query Rewrite', sub: 'Intent + RBAC', icon: <Search className="h-4 w-4" /> },
      { label: 'Dense + BM25', sub: '400M shards', icon: <Cpu className="h-4 w-4" /> },
      { label: 'RRF Fusion', sub: 'Top-80 merge', icon: <GitBranch className="h-4 w-4" /> },
      { label: 'INT8 Rerank', sub: '74ms P99', icon: <Zap className="h-4 w-4" /> },
    ],
    policy: [
      { label: 'Untrusted Text', sub: 'Web / Email', icon: <Search className="h-4 w-4" /> },
      { label: 'ONNX Guard', sub: '11ms CPU scan', icon: <ShieldCheck className="h-4 w-4" /> },
      { label: 'Rego Engine', sub: 'RBAC policy', icon: <Lock className="h-4 w-4" /> },
      { label: 'Safe Execution', sub: 'Signed audit', icon: <Activity className="h-4 w-4" /> },
    ],
    inference: [
      { label: 'WebRTC Audio', sub: 'Turn VAD', icon: <Activity className="h-4 w-4" /> },
      { label: 'KV Prefix Hash', sub: 'Hot VRAM', icon: <Cpu className="h-4 w-4" /> },
      { label: 'Draft + Verify', sub: 'Speculative', icon: <Zap className="h-4 w-4" /> },
      { label: 'Stream Out', sub: '295ms TTFT', icon: <Sparkles className="h-4 w-4" /> },
    ],
    evals: [
      { label: 'Prod Traces', sub: '1,800 golden', icon: <Activity className="h-4 w-4" /> },
      { label: 'CI Runner', sub: 'Every PR', icon: <GitBranch className="h-4 w-4" /> },
      { label: 'LLM Judge', sub: 'Rubric check', icon: <ShieldCheck className="h-4 w-4" /> },
      { label: 'Merge Gate', sub: '<1.5% delta', icon: <Lock className="h-4 w-4" /> },
    ],
  };

  const nodes = nodesMap[type] || nodesMap.agents;

  return (
    <div className="w-full rounded-xl bg-[var(--bg-surface)] p-6 hairline-all">
      {title && <div className="eyebrow mb-5">{title}</div>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        {nodes.map((node, i) => (
          <div key={node.label} className="relative flex flex-col justify-between rounded-lg bg-[var(--bg-canvas)] p-4 hairline-all">
            <div className="mb-3 flex items-center justify-between text-[var(--accent-active)]">
              {node.icon}
              <span className="font-mono text-[10px] text-[var(--text-muted)]">0{i + 1}</span>
            </div>
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">{node.label}</div>
              <div className="mt-0.5 font-mono text-[10.5px] text-[var(--text-muted)]">{node.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
