import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mic, MicOff, X, Send, Volume2, VolumeX, ArrowRight, ExternalLink } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import {
  detectLanguage,
  detectProjectWalkthrough,
  retrieveRagContext,
  type ProjectWalkthroughTarget,
} from '../utils/cloneRag';

interface CloneTerminalProps {
  mode: 'overlay' | 'hero';
}

const SLASH_CHIPS = [
  '/the short version',
  '/superpowers',
  '/walk me through AudioTruth',
  '/walk me through DocuQuery',
  '/ai stack',
  '/dsa skills',
  '/pre-med to AI',
  '/hinglish intro',
];

function getLocalFallbackAnswer(query: string, lang: 'hindi' | 'hinglish' | 'english'): string {
  const chunks = retrieveRagContext(query, 2);
  const q = query.toLowerCase();

  if (q.includes('hinglish')) {
    return 'Arre scene solid hai! Main Tyagi ka AI clone hoon—PCB se 2 mahine mein CBSE Math fod ke AI Engineering mein aayi. AudioTruth, DocuQuery (AWS + k3s), Guava MCP token engine, aur code-red multi-agent security sab khud ship kiya. Kya dekhna hai—project walkthrough ya DSA?';
  }
  if (q.includes('dsa') || q.includes('leetcode') || q.includes('algorithm')) {
    return lang === 'hinglish'
      ? 'DSA mein base rock-solid hai yaar—C++ STL ke saath LeetCode archive (Leetcode_c-) maintain karti hai. Arrays, Sliding Window, Trees, Graphs (BFS/DFS/Dijkstra), DP memo-to-tabulation, aur Big-O analysis pehle sochti hai phir code likhti hai. No brute-force drama.'
      : 'DSA fundamentals are locked in—consistent C++ archive on GitHub (Leetcode_c-). Solid across arrays, sliding window, two pointers, trees, graphs (BFS/DFS/Dijkstra/DSU), and DP memoization/tabulation, always analyzing Big-O time and space first.';
  }
  if (lang === 'hindi') {
    return `बढ़िया सवाल है! ${chunks[0]?.content.slice(0, 220) || PROFILE.heroStatement}`;
  }
  if (lang === 'hinglish') {
    return `No cap, seedha point pe aate hain: ${chunks[0]?.content.slice(0, 240) || PROFILE.heroStatement}`;
  }
  return chunks[0]?.content.slice(0, 280) || PROFILE.heroStatement;
}

const SARVAM_BASE = import.meta.env.DEV ? '/api/sarvam' : 'https://api.sarvam.ai';

export const CloneTerminal: React.FC<CloneTerminalProps> = ({ mode }) => {
  const navigate = useNavigate();
  const { setCloneOpen, setResumeOpen, setDeckOpen, soundOn, toggleSound, playClick } =
    usePortfolio();
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const [status, setStatus] = useState<'IDLE' | 'THINKING' | 'SPEAKING'>('SPEAKING');
  const [engineLabel, setEngineLabel] = useState<string>(() => {
    if (import.meta.env.VITE_SARVAM_API_KEY) return 'SARVAM + RAG';
    if (import.meta.env.VITE_GEMINI_API_KEY) return 'GEMINI + RAG';
    return 'LOCAL RAG';
  });
  const [ragCount, setRagCount] = useState(0);
  const [walkthroughTarget, setWalkthroughTarget] = useState<ProjectWalkthroughTarget | null>(null);
  const [fullText, setFullText] = useState(
    `Yo! Clone loaded, weights synced, RAG index hot. I'm ${PROFILE.shortName}—ask in English, Hindi, or Hinglish. Try "walk me through AudioTruth" or hit /dsa skills.`
  );
  const [displayedText, setDisplayedText] = useState('');
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const historyRef = useRef<{ role: 'user' | 'assistant'; content: string }[]>([]);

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

  const stopAllAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakBrowserFallback = useCallback(
    (text: string, lang: 'hindi' | 'hinglish' | 'english') => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setStatus('IDLE');
        return;
      }
      try {
        const utter = new SpeechSynthesisUtterance(text);
        const voices = voicesRef.current.length
          ? voicesRef.current
          : window.speechSynthesis.getVoices();
        const femaleVoice =
          voices.find(
            (v) =>
              (lang === 'hindi'
                ? /hi-IN|hindi|lekha|swara|neerja/i.test(`${v.name} ${v.lang}`)
                : /neerja|aria|jenny|zira|samantha|victoria|karen|female|google uk english female|google us english/i.test(
                    `${v.name} ${v.lang}`
                  )) && /^(en|hi)/i.test(v.lang)
          ) || voices.find((v) => /^en/i.test(v.lang));
        if (femaleVoice) utter.voice = femaleVoice;
        utter.lang = lang === 'hindi' ? 'hi-IN' : 'en-IN';
        utter.rate = 1.04;
        utter.pitch = 1.08;
        utter.onend = () => setStatus('IDLE');
        utter.onerror = () => setStatus('IDLE');
        window.speechSynthesis.speak(utter);
      } catch {
        setStatus('IDLE');
      }
    },
    []
  );

  const speak = useCallback(
    async (text: string, lang: 'hindi' | 'hinglish' | 'english') => {
      stopAllAudio();
      if (!voiceEnabled) {
        setStatus('IDLE');
        return;
      }

      const sarvamKey = import.meta.env.VITE_SARVAM_API_KEY as string | undefined;
      if (sarvamKey) {
        try {
          const res = await fetch(`${SARVAM_BASE}/text-to-speech`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'api-subscription-key': sarvamKey,
            },
            body: JSON.stringify({
              text: text.slice(0, 700),
              language_code: lang === 'english' ? 'en-IN' : 'hi-IN',
              model: 'bulbul:v4-flash',
              speaker: lang === 'hindi' ? 'kavya_hi_conversational' : 'ishita_enhi_companion',
              pace: 1.04,
              speech_sample_rate: 24000,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            const b64 = data?.audios?.[0];
            if (b64) {
              const audio = new Audio(`data:audio/wav;base64,${b64}`);
              audioRef.current = audio;
              audio.onended = () => setStatus('IDLE');
              audio.onerror = () => speakBrowserFallback(text, lang);
              await audio.play();
              return;
            }
          }
        } catch {
          // Graceful fallback to browser TTS
        }
      }

      speakBrowserFallback(text, lang);
    },
    [voiceEnabled, stopAllAudio, speakBrowserFallback]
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
    }, 14);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [fullText, voiceEnabled]);

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  const askSarvamLLM = useCallback(
    async (
      query: string,
      systemPrompt: string
    ): Promise<{ text: string; modelUsed: string } | null> => {
      const sarvamKey = import.meta.env.VITE_SARVAM_API_KEY as string | undefined;
      if (!sarvamKey) return null;

      const modelsToTry = ['sarvam-105b', 'sarvam-105b-conversations'];
      for (const model of modelsToTry) {
        try {
          const res = await fetch(`${SARVAM_BASE}/v2/chat/completions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'api-subscription-key': sarvamKey,
            },
            body: JSON.stringify({
              model,
              temperature: 0.72,
              max_tokens: 240,
              messages: [
                { role: 'system', content: systemPrompt },
                ...historyRef.current.slice(-4),
                { role: 'user', content: query },
              ],
            }),
          });
          if (!res.ok) continue;
          const data = await res.json();
          const content = data?.choices?.[0]?.message?.content;
          if (typeof content === 'string' && content.trim()) {
            const clean = content.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/[*#`]/g, '').trim();
            if (clean) return { text: clean, modelUsed: 'SARVAM + RAG' };
          }
        } catch {
          // try next model
        }
      }
      return null;
    },
    []
  );

  const askGeminiFallback = useCallback(
    async (query: string, systemPrompt: string): Promise<{ text: string; modelUsed: string } | null> => {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
      if (!apiKey) return null;
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser asks: ${query}` }] },
              ],
            }),
          }
        );
        if (!res.ok) return null;
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === 'string' && text.trim()) {
          return { text: text.replace(/[*#`]/g, '').trim(), modelUsed: 'GEMINI + RAG' };
        }
      } catch {
        // fallback below
      }
      return null;
    },
    []
  );

  const askClone = useCallback(
    async (query: string) => {
      const cleaned = query.trim();
      if (!cleaned) return;
      playClick(620);
      setInput('');
      setStatus('THINKING');
      stopAllAudio();

      const lang = detectLanguage(cleaned);
      const chunks = retrieveRagContext(cleaned, 4);
      setRagCount(chunks.length);

      // Detect project walkthrough intent and auto-redirect behind the terminal!
      const target = detectProjectWalkthrough(cleaned);
      if (target) {
        setWalkthroughTarget(target);
        navigate(target.route);
      } else {
        setWalkthroughTarget(null);
      }

      const ragContextBlock = chunks
        .map((c, idx) => `[CHUNK ${idx + 1} · ${c.title}]\n${c.content}`)
        .join('\n\n');

      const langRule =
        lang === 'hindi'
          ? 'The user wrote in Hindi (Devanagari). Reply in natural, sharp Gen-Z Hindi/Hinglish (Devanagari + English tech terms like RAG, API, Big-O, Docker).'
          : lang === 'hinglish'
          ? 'The user wrote in Hinglish (Roman Hindi + English). Reply in cool, natural Gen-Z Hinglish (Roman script, casual developer vibe like "yaar", "no cap", "lowkey", "scene solid hai", "seedha point pe aate hain" — keep it sharp and never cringe).'
          : 'The user wrote in English. Reply in crisp, confident Gen-Z developer English with subtle wit (light slang like "no cap", "lowkey", "shipped fast") while sounding genuinely sharp technically.';

      const walkthroughNote = target
        ? `IMPORTANT: I just redirected the visitor to the "${target.title}" case study page (${target.route}). Start by acknowledging you pulled up ${target.title} for them, then give a crisp, impressive technical walkthrough of how it works.`
        : '';

      const systemPrompt = [
        `You are Tyagi — the female AI clone of ${PROFILE.name} (${PROFILE.titleLine}).`,
        `Persona: Friendly, witty Gen-Z AI engineer who actually builds systems from fundamentals (not just wrapping LLM APIs). Deeply fluent in AI/ML, RAG, Vector DBs, MCP, multi-agent architectures, FastAPI, Docker/k3s, cloud, AND DSA (C++, Big-O time/space complexity, graphs, DP, trees, sliding window).`,
        langRule,
        walkthroughNote,
        `Ground ALL claims about Sneha, her skills, and her projects strictly in the retrieved RAG context below. For general tech or DSA questions, explain cleanly like a sharp senior-level developer with real Big-O/architecture insight.`,
        `Response format: 2-4 crisp spoken sentences max. Plain text only — zero markdown bullets, zero asterisks, zero headers.`,
        `\n--- RETRIEVED RAG CONTEXT ---\n${ragContextBlock}`,
      ]
        .filter(Boolean)
        .join('\n');

      const sarvamRes = await askSarvamLLM(cleaned, systemPrompt);
      const finalRes =
        sarvamRes ||
        (await askGeminiFallback(cleaned, systemPrompt)) || {
          text: getLocalFallbackAnswer(cleaned, lang),
          modelUsed: 'LOCAL RAG',
        };

      setEngineLabel(finalRes.modelUsed);
      historyRef.current = [
        ...historyRef.current.slice(-4),
        { role: 'user', content: cleaned },
        { role: 'assistant', content: finalRes.text },
      ];

      setStatus('SPEAKING');
      setFullText(finalRes.text);
      void speak(finalRes.text, lang);
    },
    [playClick, stopAllAudio, navigate, askSarvamLLM, askGeminiFallback, speak]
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
      setFullText(
        'Voice input isn’t supported in this browser, yaar. Type in English, Hindi, or Hinglish—or hit any chip above!'
      );
      return;
    }
    if (listening) {
      setListening(false);
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setListening(false);
        void askClone(transcript);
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
                if (!next) stopAllAudio();
                return next;
              });
            }}
            aria-label={voiceEnabled ? 'Mute clone voice' : 'Unmute clone voice'}
            title={voiceEnabled ? 'Mute clone voice' : 'Unmute clone voice'}
            className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.1em] text-zinc-400 transition-colors hover:text-white"
          >
            {voiceEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-zinc-500" />
            )}
            <span className="hidden sm:inline">{voiceEnabled ? 'VOICE' : 'MUTED'}</span>
          </button>

          <span className="hidden font-mono text-[10px] tracking-[0.12em] text-zinc-500 md:inline">
            {engineLabel}
            {ragCount > 0 ? ` · ${ragCount} CHUNKS` : ''}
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

      {/* Center Iridescent 3D Sculpted AI Head (pure black backdrop + cursor tilt) */}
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
            className={`relative h-[260px] w-[260px] select-none object-contain mix-blend-lighten transition-all duration-300 sm:h-[340px] sm:w-[340px] lg:h-[400px] lg:w-[400px] ${
              status === 'SPEAKING'
                ? 'scale-[1.03] drop-shadow-[0_0_28px_rgba(34,211,238,0.18)]'
                : status === 'THINKING'
                ? 'scale-[0.99] opacity-85'
                : 'opacity-95'
            }`}
          />
        </div>

        {/* Auto-Redirect Walkthrough Banner */}
        {walkthroughTarget && (
          <button
            type="button"
            onClick={() => setCloneOpen(false)}
            className="mt-2 inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-blue-500/15 px-3.5 py-1.5 font-mono text-[11px] text-blue-200 transition-colors hover:bg-blue-500/25"
          >
            <span>Opened {walkthroughTarget.title} case study behind this terminal</span>
            <ExternalLink className="h-3 w-3" />
            <span className="underline">View page</span>
          </button>
        )}

        {/* 8 Slash-Command Chips */}
        <div className="mt-4 flex max-w-5xl flex-wrap items-center justify-center gap-2">
          {SLASH_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => void askClone(chip)}
              className="rounded border border-white/10 bg-[#14161A]/90 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 transition-all hover:border-white/30 hover:bg-[#1B1E24] hover:text-white"
            >
              {chip}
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
              void askClone(input);
            }}
            className="flex w-full items-center gap-2 border border-white/25 bg-[#0E1013] px-3 py-2 md:w-[340px]"
          >
            <span className="font-mono text-[13px] text-zinc-400">&gt;</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? 'sun rahi hoon…' : 'English / Hindi / Hinglish…'}
              className="w-full bg-transparent font-mono text-[13px] text-white placeholder-zinc-500 focus:outline-none"
              aria-label="Ask Tyagi's clone a question"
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
                stopAllAudio();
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
