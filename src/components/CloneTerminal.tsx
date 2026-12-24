import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Mic, MicOff, X, Send, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { CLONE_COMMANDS, PROFILE, FEATURED_PROJECTS, SKILL_MAPPINGS } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';

interface CloneTerminalProps {
  mode: 'overlay' | 'hero';
}

function getCloneAnswer(query: string): string {
  const q = query.trim().toLowerCase();
  const exact = CLONE_COMMANDS.find((c) => c.command.toLowerCase() === q);
  if (exact) return exact.response;

  if (q.includes('audiotruth') || q.includes('deepfake') || q.includes('audio') || q.includes('spoof') || q.includes('proud') || q.includes('teach')) {
    return 'AudioTruth is closest to her heart—born while teaching kids about sound waves, when she noticed AI-generated speech carries uncanny waveform uniformity. She dove into research (incl. AlBadawy et al., IEEE on HOS bicoherence phase decoupling), handled background noise via SNR/clipping/silence telemetry, and shipped audiotruth.vercel.app with 14 forensic signals and 4s sliding windows.';
  }
  if (q.includes('docuquery') || q.includes('rag') || q.includes('aws') || q.includes('k3s') || q.includes('docker')) {
    return 'DocuQuery is her page-cited RAG REST API & web app deployed on AWS EC2 + Docker + k3s with GitHub Actions CI. It preserves 1-based page numbers, similarity scores, and latency telemetry.';
  }
  if (q.includes('guava') || q.includes('token') || q.includes('mcp')) {
    return 'Guava cuts agent token bloat with ASTSlicer, RepoGraph PageRank, HybridMemoryManager, a 3-tier model router, a stdio JSON-RPC 2.0 MCP server, and a BPE cost profiler.';
  }
  if (q.includes('code-red') || q.includes('code red') || q.includes('security') || q.includes('audit')) {
    return 'code-red runs a 3-agent Red Team → Blue Team → Mediator security loop with a zero-token SHA-256-cached AST pre-filter and fail-before/pass-after regression proofs.';
  }
  if (q.includes('voice') || q.includes('startup') || q.includes('webrtc')) {
    return 'At her AI solutions startup, Tyagi builds real-time voice agents—check out voice_engine on GitHub for her Python server and frontend build.';
  }
  if (q.includes('satellite') || q.includes('aqi') || q.includes('geo')) {
    return 'Her AQI Intelligence System v2.0 combines EPA breakpoint formulas, CAMS/Open-Meteo satellite downscaling via Random Forest, and 7-day GradientBoosting forecasting.';
  }
  if (q.includes('pcb') || q.includes('pcmb') || q.includes('cbse') || q.includes('math') || q.includes('pivot') || q.includes('pre-med') || q.includes('switch')) {
    return 'She started in 11th standard on the PCB medical track, realized in 12th she wanted to build intelligent systems, taught herself CBSE Mathematics in two months, cleared it to become PCMB, and entered CS & AI Engineering at IILM University. Adaptability in action!';
  }
  if (q.includes('cataract') || q.includes('uncertacat') || q.includes('medical') || q.includes('uncertainty')) {
    return 'UncertaCat (collaborative project merged from UmarIqbal000/UncertaCat-Modules) pairs cataract screening, severity grading, epistemic uncertainty, and unsupervised hospital domain adaptation.';
  }
  if (q.includes('next project') || q.includes('idea') || q.includes('burnout') || q.includes('decide') || q.includes('plan') || q.includes('convenience') || q.includes('vibe')) {
    return "Tyagi builds around high-leverage friction. Whenever she spots repetitive manual work—like patching security bugs across vibe-coded apps—she automates the fix. That exact instinct sparked code-red (orchestrating up to 9 specialized agents in defense-grade mode to attack, patch, and verify). Spot friction, isolate the bottleneck, ship the agent.";
  }
  if (q.includes('48') || q.includes('messy') || q.includes('debug') || q.includes('stabiliz') || q.includes('first') || q.includes('cache') || q.includes('caching') || q.includes('hallucinat')) {
    return 'Her 48-hour playbook: Hours 1–8 define target SLAs and baseline failure gaps. Next, trace the full pipeline end-to-end—vector DB recall, chunking, hallucination gates, and latency bottlenecks. Finally, ship semantic/prompt caching, deterministic pre-filters, and regression evals so reliability climbs while token spend drops.';
  }
  if (q.includes('team') || q.includes('work with') || q.includes('personality') || q.includes('playful') || q.includes('culture') || q.includes('name')) {
    return "Serious about the craft, playful about the vibe. Tyagi checks integrations end-to-end—never settling for 'good enough'—while keeping the room calm, cheerful, and easy to work with. That’s why serious AI systems end up named Guava, code-red, and Real or Cap.";
  }
  if (q.includes('why you') || q.includes('bet on you') || q.includes('stand out') || q.includes('different') || q.includes('fresher') || q.includes('llm api') || q.includes('fundamental')) {
    return "Most grads jump straight to calling an LLM API—burning tokens on problems deterministic code solves for free. Tyagi starts with CS fundamentals, DSP, ASTs, caching, and statistical baselines first, then brings in LLMs only where probabilistic reasoning truly earns its cost. That's the exact ethos behind Guava, code-red, and AudioTruth.";
  }
  if (q.includes('fail') || q.includes('mistake') || q.includes('broke') || q.includes('conflict') || q.includes('hr') || q.includes('reddit') || q.includes('lesson')) {
    return 'She built an anonymous corporate conflict-resolution forum with real-time trigger detection to alert HR before disputes escalated. The NLP pipeline worked—the real blocker was privacy law, k-anonymity, PII redaction, and legal auditability. Lesson learned: safe AI starts with privacy-preserving architecture and compliance boundaries before model code. She still plans to revisit it.';
  }
  if (q.includes('two year') || q.includes('2 year') || q.includes('future') || q.includes('italy') || q.includes('italian') || q.includes('finance') || q.includes('fintech') || q.includes('overseas') || q.includes('europe')) {
    return 'In two years, Tyagi aims to engineer high-stakes, compliant AI systems—explainable risk models, audit-ready RAG, and low-latency pipelines—inside a global fintech or financial engineering team, with her sights set on Europe (especially Italy).';
  }
  if (q.includes('mentor') || q.includes('junior') || q.includes('advice') || q.includes('roadmap') || q.includes('guidance') || q.includes('begin')) {
    return 'Tyagi loves mentoring juniors! Her top 3 tips: 1) Nail CS/math fundamentals before chasing hype frameworks, 2) Build & deploy real projects instead of API wrappers, and 3) Turn your background into an edge. Scroll to the "For juniors & mentorship" section or reach out via /contact for a 1:1!';
  }
  if (q.includes('superpower') || q.includes('learn') || q.includes('fast')) {
    return 'Tyagi’s superpowers: reads a paper before lunch, ships a live app before dinner, learns new stacks in an afternoon, and loves turning messy ambiguity into deployed AI systems.';
  }
  if (q.includes('gdg') || q.includes('google developer') || q.includes('iilm') || q.includes('hackathon') || q.includes('hack o') || q.includes('hackoclock') || q.includes('event')) {
    return "In 2025–26, Tyagi served as Events & Management Lead for GDG on Campus at IILM University, Greater Noida—running HackO'Clock 2.0 (a 24-hour offline hackathon with Unstop screening, Google tech stack tracks, and UN SDG themes) after helping organize HackO'Clock 1.0 as a team member.";
  }
  if (q.includes('wids') || q.includes('stanford') || q.includes('club') || q.includes('lead')) {
    return 'Tyagi is Lead of Women in Data Science (WiDS), a Stanford-affiliated club, and also served as Events & Management Lead for GDG Chapter at IILM University (2025–26).';
  }
  if (q.includes('hire') || q.includes('role') || q.includes('contact') || q.includes('email') || q.includes('relocat') || q.includes('abroad')) {
    return `Yes! Open to full-time AI Engineer fresher roles, internships, freelancing, founding teams, and advisory — especially relocating abroad. Reach her at ${PROFILE.email} or /contact.`;
  }
  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return 'Hey! Tyagi’s witty AI clone is online. Ask about AudioTruth, DocuQuery, Guava, code-red, voice_engine, UncertaCat, or tap any slash command above!';
  }
  return `Good question about "${query.trim()}"! Try asking about AudioTruth, DocuQuery, Guava, code-red, UncertaCat, AQI downscaling, or /superpowers.`;
}

export const CloneTerminal: React.FC<CloneTerminalProps> = ({ mode }) => {
  const { setCloneOpen, setResumeOpen, setDeckOpen, soundOn, toggleSound, playClick } = usePortfolio();
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const [status, setStatus] = useState<'IDLE' | 'THINKING' | 'SPEAKING'>('SPEAKING');
  const [fullText, setFullText] = useState(
    `Clone loaded. Weights synced. Context window primed. I'm ${PROFILE.shortName}'s AI variant. Ask away.`
  );
  const [displayedText, setDisplayedText] = useState('');
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const voices = voicesRef.current.length ? voicesRef.current : window.speechSynthesis.getVoices();
        const femaleVoice =
          voices.find(
            (v) =>
              /neerja|aria|jenny|zira|samantha|victoria|karen|tessa|moira|female|google us english|google uk english female/i.test(
                `${v.name} ${v.lang}`
              ) && /^en/i.test(v.lang)
          ) || voices.find((v) => /^en/i.test(v.lang));
        if (femaleVoice) {
          utter.voice = femaleVoice;
        }
        utter.rate = 1.02;
        utter.pitch = 1.08;
        utter.onend = () => setStatus('IDLE');
        window.speechSynthesis.speak(utter);
      } catch {
        // ignore speech synthesis restrictions
      }
    },
    [voiceEnabled]
  );

  // Typewriter animation
  useEffect(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setDisplayedText('');
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      idx += 2;
      if (idx >= fullText.length) {
        setDisplayedText(fullText);
        if (timerRef.current) window.clearInterval(timerRef.current);
        if (!voiceEnabled) setStatus('IDLE');
      } else {
        setDisplayedText(fullText.slice(0, idx));
      }
    }, 16);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [fullText, voiceEnabled]);

  useEffect(() => {
    inputRef.current?.focus();
    speak(
      `Clone loaded. Weights synced. Context window primed. I'm ${PROFILE.shortName}'s AI variant. Ask away.`
    );
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speak]);

  const askGemini = useCallback(async (query: string): Promise<string | null> => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
    if (!apiKey) return null;
    try {
      const systemContext = [
        `You are Tyagi, the friendly, witty, technically sharp female AI clone of ${PROFILE.name} (${PROFILE.titleLine}).`,
        `Location: ${PROFILE.location}. Email: ${PROFILE.email}. Availability: ${PROFILE.availability}`,
        `Story: Started in 11th on PCB medical track, taught herself CBSE Math in 2 months in 12th to become PCMB, entered CS & AI Engineering at IILM University. Lead of WiDS (Stanford-affiliated) and Events & Management Lead for GDG Chapter IILM University (2025-26), where she led HackO'Clock 2.0 (after organizing HackO'Clock 1.0).`,
        `Flagship projects: ${FEATURED_PROJECTS.map((p) => `${p.title} (${p.subtitle})`).join('; ')}.`,
        `Other work: voice_engine (startup voice calling agent using Vector Databases, LLM observability, and fallback agent routing), UncertaCat (collaborative cataract screening + uncertainty UDA), AQI Intelligence System (satellite downscaling).`,
        `Skills: ${SKILL_MAPPINGS.map((s) => `${s.category}: ${s.skills.join(', ')}`).join(' | ')}.`,
        `Engineering ethos: fundamentals first before calling LLM APIs to save tokens; serious about end-to-end rigor, playful about the vibe.`,
        `2-year goal: shipping compliant, explainable AI inside a global fintech/financial engineering team, ideally in Europe (Italy).`,
        `Reply concisely in 2-3 punchy, natural spoken sentences (no markdown bullets or asterisks).`,
      ].join('\n');

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemContext}\n\nUser asks: ${query}` }] }],
          }),
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return typeof text === 'string' && text.trim() ? text.trim() : null;
    } catch {
      return null;
    }
  }, []);

  const askClone = useCallback(
    async (query: string) => {
      const cleaned = query.trim();
      if (!cleaned) return;
      playClick(620);
      setInput('');
      setStatus('THINKING');
      const geminiReply = await askGemini(cleaned);
      const answer = geminiReply || getCloneAnswer(cleaned);
      setStatus('SPEAKING');
      setFullText(answer);
      speak(answer);
    },
    [playClick, speak, askGemini]
  );

  const toggleMic = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setStatus('SPEAKING');
      setFullText('Voice input is not supported in this browser. Type your question or tap any slash command above.');
      return;
    }
    if (listening) {
      setListening(false);
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setListening(false);
        askClone(transcript);
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const wrapperClass =
    mode === 'overlay'
      ? 'fixed inset-0 lg:left-[252px] z-50 flex flex-col justify-between bg-black'
      : 'absolute inset-0 z-20 flex flex-col justify-between bg-black';

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 12,
      ry: nx * 16,
      tx: nx * 12,
      ty: ny * 8,
    });
  };

  return (
    <div
      className={`${wrapperClass} animate-fade-in-up`}
      role="dialog"
      aria-label="Talk to Sneha's AI clone"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0, tx: 0, ty: 0 })}
    >
      {/* Persistent Top Utility Bar matching brandon.wtf */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <div className="flex items-center gap-4">
          {/* Top-left [ SOUND ON / OFF ] strictly controls background ambient sound */}
          <button
            type="button"
            onClick={() => {
              playClick(500);
              toggleSound();
            }}
            aria-pressed={soundOn}
            className="font-mono text-[11px] tracking-[0.12em] text-zinc-300 transition-colors hover:text-white"
          >
            [ {soundOn ? 'SOUND OFF' : 'SOUND ON'} ]
          </button>

          {/* Subtle separate clone voice mute icon */}
          <button
            type="button"
            onClick={() => {
              setVoiceEnabled((prev) => {
                const next = !prev;
                if (!next && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                return next;
              });
            }}
            aria-label={voiceEnabled ? 'Mute clone voice' : 'Unmute clone voice'}
            title={voiceEnabled ? 'Mute clone voice' : 'Unmute clone voice'}
            className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.1em] text-zinc-500 transition-colors hover:text-white"
          >
            {voiceEnabled ? <Volume2 className="h-3.5 w-3.5 text-emerald-400" /> : <VolumeX className="h-3.5 w-3.5 text-zinc-500" />}
            <span className="hidden sm:inline">{voiceEnabled ? 'VOICE' : 'MUTED'}</span>
          </button>

          <span className="hidden font-mono text-[10px] tracking-[0.12em] text-zinc-500 md:inline">
            {import.meta.env.VITE_GEMINI_API_KEY ? 'GEMINI LIVE' : 'LOCAL MODEL'}
          </span>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => {
              playClick(540);
              setResumeOpen(true);
            }}
            className="hidden sm:inline font-mono text-[11px] tracking-[0.1em] text-zinc-300 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
          >
            RESUME
          </button>
          <button
            type="button"
            onClick={() => {
              playClick(560);
              setDeckOpen(true);
            }}
            className="hidden sm:inline font-mono text-[11px] tracking-[0.1em] text-zinc-300 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
          >
            DECK
          </button>
          <Link
            to="/contact"
            onClick={() => {
              playClick(620);
              setCloneOpen(false);
            }}
            className="inline-flex items-center gap-2 bg-white px-4 py-2 font-mono text-[11px] font-medium tracking-[0.1em] text-[#0A0B0D] transition-colors hover:bg-zinc-200"
          >
            <span>GET IN TOUCH</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Center Iridescent 3D Sculpted AI Head (pointer-tracking 3D tilt + pure black backdrop) */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-4">
        <div
          className="relative flex items-center justify-center transition-transform duration-200 ease-out"
          style={{
            transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(${tilt.tx}px, ${tilt.ty}px, 0)`,
          }}
        >
          <img
            src="/clone-head.png"
            alt="Sneha Tyagi iridescent 3D AI clone head"
            className={`relative h-[260px] w-[260px] select-none object-contain mix-blend-lighten transition-all duration-300 sm:h-[360px] sm:w-[360px] lg:h-[420px] lg:w-[420px] ${
              status === 'SPEAKING'
                ? 'scale-[1.03] drop-shadow-[0_0_28px_rgba(34,211,238,0.18)]'
                : status === 'THINKING'
                ? 'scale-[0.99] opacity-85'
                : 'opacity-95'
            }`}
          />
        </div>

        {/* 8 Slash-Command Chips */}
        <div className="mt-4 flex max-w-5xl flex-wrap items-center justify-center gap-2">
          {CLONE_COMMANDS.map((cmd) => (
            <button
              key={cmd.command}
              type="button"
              onClick={() => askClone(cmd.command)}
              className="rounded border border-white/10 bg-[#14161A]/85 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 backdrop-blur-sm transition-all hover:border-white/30 hover:bg-[#1B1E24] hover:text-white"
            >
              {cmd.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Terminal Bar */}
      <div className="relative z-10 border-t border-white/10 bg-black px-6 py-6 lg:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 md:flex-row md:items-center md:justify-between">
          {/* Output Area */}
          <div className="flex-1 md:pr-8">
            <div className="mb-2 flex items-center gap-2 font-mono text-[10.5px] tracking-[0.14em] text-zinc-400">
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  status === 'SPEAKING'
                    ? 'bg-emerald-400 animate-pulse'
                    : status === 'THINKING'
                    ? 'bg-blue-400 animate-pulse'
                    : 'bg-white'
                }`}
              />
              <span>
                {PROFILE.shortName.toUpperCase()}&apos;S CLONE / {status}
              </span>
            </div>
            <p className="min-h-[3.2rem] font-mono text-[15px] leading-[1.5] text-zinc-100 sm:text-[17px]">
              {displayedText}
              <span className="caret-blink ml-0.5 inline-block h-[1em] w-[2px] align-middle bg-white" />
            </p>
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askClone(input);
            }}
            className="flex w-full items-center gap-2 border border-white/25 bg-[#0E1013] px-3 py-2 md:w-[340px]"
          >
            <span className="font-mono text-[13px] text-zinc-400">&gt;</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? 'listening…' : 'type, or tap mic'}
              className="w-full bg-transparent font-mono text-[13px] text-white placeholder-zinc-500 focus:outline-none"
              aria-label="Ask Sneha's clone a question"
            />
            {input.trim() ? (
              <button
                type="submit"
                aria-label="Send message"
                className="flex items-center gap-1 rounded border border-white/20 bg-white/10 px-2 py-1 font-mono text-[10px] tracking-[0.1em] text-white hover:bg-white/20"
              >
                <Send className="h-3 w-3" />
              </button>
            ) : (
              <button
                type="button"
                onClick={toggleMic}
                aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                className={`flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] tracking-[0.1em] transition-colors ${
                  listening
                    ? 'border-red-400/60 bg-red-500/20 text-red-200'
                    : 'border-white/20 bg-transparent text-zinc-300 hover:border-white/40 hover:text-white'
                }`}
              >
                {listening ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                <span>MIC</span>
              </button>
            )}
          </form>

          {/* Circular Close Button */}
          <div className="flex flex-row items-center gap-3 md:flex-col md:gap-1.5">
            <button
              type="button"
              onClick={() => {
                playClick(420);
                setCloneOpen(false);
              }}
              aria-label="Close clone terminal"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-white/30 bg-white/5 text-white transition-all hover:scale-105 hover:border-white/60 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
            <span className="font-mono text-[9.5px] tracking-[0.12em] text-zinc-400">
              ESC / SEND IT BACK
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
