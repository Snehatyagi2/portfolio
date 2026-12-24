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
    return 'Hi! Main Sneha ka AI clone hoon. Maine 11th mein PCB liya tha, phir 12th mein 2 mahine mein CBSE Math clear karke CS & AI Engineering join kiya. AudioTruth, DocuQuery (AWS + k3s), Guava MCP token engine, aur code-red sab maine end-to-end build kiya hai. Aap kis project ya skill ke baare mein jaanna chahte ho?';
  }
  if (q.includes('dsa') || q.includes('leetcode') || q.includes('algorithm')) {
    return lang === 'hinglish'
      ? 'DSA fundamentals kaafi strong hain—GitHub pe C++ mein Leetcode_c- archive maintain karti hoon. Arrays, Sliding Window, Two Pointers, Trees, Graphs (BFS, DFS, Dijkstra, DSU), aur DP memoization se tabulation tak, hamesha pehle time aur space complexity analyze karti hoon.'
      : 'My DSA fundamentals are grounded in a consistent C++ LeetCode archive (Leetcode_c-). I work comfortably across arrays, sliding window, two pointers, trees, graphs (BFS, DFS, Dijkstra, topological sort, DSU), and dynamic programming—always starting with Big-O time and space complexity.';
  }
  if (q.includes('short version')) {
    return 'I’m Tyagi, Sneha’s AI clone. Sneha is a 3rd-year CS (AI) student in Bengaluru who pivoted from pre-med PCB by clearing CBSE Math in two months. She ships real-time voice agents, AudioTruth, DocuQuery on AWS/k3s, Guava MCP, and code-red.';
  }
  if (q.includes('superpower')) {
    return 'Fast learning, fundamentals-first thinking, and reliable end-to-end execution. Instead of calling an LLM API blindly, I solve what can be done deterministically with DSP, ASTs, caching, and classical ML first.';
  }
  if (lang === 'hindi') {
    return chunks[0]?.content || PROFILE.heroStatement;
  }
  if (lang === 'hinglish') {
    return `Seedha answer deta hoon: ${chunks[0]?.content || PROFILE.heroStatement}`;
  }
  return chunks[0]?.content || PROFILE.heroStatement;
}

const SARVAM_BASE = import.meta.env.DEV ? '/api/sarvam' : 'https://api.sarvam.ai';

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

export const CloneTerminal: React.FC<CloneTerminalProps> = ({ mode }) => {
  const navigate = useNavigate();
  const { setCloneOpen, setResumeOpen, setDeckOpen, soundOn, toggleSound, playClick } =
    usePortfolio();

  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [micOn, setMicOn] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [status, setStatus] = useState<'IDLE' | 'LISTENING' | 'THINKING' | 'SPEAKING'>('IDLE');
  const [engineLabel, setEngineLabel] = useState<string>(() => {
    if (import.meta.env.VITE_SARVAM_API_KEY) return 'SARVAM + RAG';
    if (import.meta.env.VITE_GEMINI_API_KEY) return 'GEMINI + RAG';
    return 'LOCAL RAG';
  });
  const [ragCount, setRagCount] = useState(0);
  const [walkthroughTarget, setWalkthroughTarget] = useState<ProjectWalkthroughTarget | null>(null);
  const [fullText, setFullText] = useState(
    `Clone loaded. RAG index synced. I'm ${PROFILE.shortName}—ask me in English, Hindi, or Hinglish. Try "walk me through AudioTruth" or turn MIC ON for hands-free conversation.`
  );
  const [displayedText, setDisplayedText] = useState('');
  const [input, setInput] = useState('');

  // Refs for smooth organic head movement, audio cancellation & barge-in
  const headWrapRef = useRef<HTMLDivElement | null>(null);
  const pointerTargetRef = useRef({ nx: 0, ny: 0 });
  const pointerSmoothRef = useRef({ nx: 0, ny: 0 });
  const statusRef = useRef<'IDLE' | 'LISTENING' | 'THINKING' | 'SPEAKING'>('IDLE');
  const micOnRef = useRef(false);
  const voiceEnabledRef = useRef(true);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const historyRef = useRef<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const lastBargeAtRef = useRef(0);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    micOnRef.current = micOn;
  }, [micOn]);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  // Preload browser speech voices asynchronously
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

  // Continuous organic human-like head movement + damped cursor tracking + speaking nod cadence
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const start = performance.now();

    const animate = (now: number) => {
      const t = (now - start) / 1000;
      const cur = pointerSmoothRef.current;
      const tgt = pointerTargetRef.current;
      cur.nx += (tgt.nx - cur.nx) * 0.06;
      cur.ny += (tgt.ny - cur.ny) * 0.06;

      // Subtle natural human breathing & micro-turns
      const idleYaw = Math.sin(t * 0.65) * 4.5 + Math.sin(t * 1.42) * 1.4;
      const idlePitch = Math.cos(t * 0.52) * 2.8 + Math.sin(t * 1.1) * 0.9;
      const idleRoll = Math.sin(t * 0.44) * 1.4;
      const breatheY = Math.sin(t * 1.15) * 5;

      // Extra cadence nod while speaking, subtle attentive lean while listening
      const s = statusRef.current;
      const speakNod = s === 'SPEAKING' ? Math.sin(t * 5.2) * 2.6 + Math.sin(t * 2.7) * 1.6 : 0;
      const speakScale = s === 'SPEAKING' ? 1.02 + Math.sin(t * 4.4) * 0.012 : s === 'LISTENING' ? 1.04 : 1;
      const listenTilt = s === 'LISTENING' ? -2.2 : 0;

      const rotY = idleYaw + cur.nx * 18;
      const rotX = idlePitch + speakNod - cur.ny * 12;
      const rotZ = idleRoll + listenTilt + cur.nx * 2;
      const transX = cur.nx * 14 + Math.sin(t * 0.5) * 3;
      const transY = breatheY + cur.ny * 8;

      if (headWrapRef.current) {
        headWrapRef.current.style.transform = `perspective(950px) translate3d(${transX.toFixed(2)}px, ${transY.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${speakScale.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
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

  const interruptForBargeIn = useCallback(() => {
    const now = Date.now();
    if (now - lastBargeAtRef.current < 300) return;
    lastBargeAtRef.current = now;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    stopAllAudio();
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setStatus('LISTENING');
  }, [stopAllAudio]);

  const speakBrowserFallback = useCallback(
    (text: string, lang: 'hindi' | 'hinglish' | 'english') => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setStatus(micOnRef.current ? 'LISTENING' : 'IDLE');
        return;
      }
      try {
        window.speechSynthesis.cancel();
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
        utter.rate = 1.03;
        utter.pitch = 1.06;
        utter.onend = () => setStatus(micOnRef.current ? 'LISTENING' : 'IDLE');
        utter.onerror = () => setStatus(micOnRef.current ? 'LISTENING' : 'IDLE');
        window.speechSynthesis.speak(utter);
      } catch {
        setStatus(micOnRef.current ? 'LISTENING' : 'IDLE');
      }
    },
    []
  );

  const speak = useCallback(
    async (text: string, lang: 'hindi' | 'hinglish' | 'english', signal?: AbortSignal) => {
      stopAllAudio();
      if (!voiceEnabledRef.current) {
        setStatus(micOnRef.current ? 'LISTENING' : 'IDLE');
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
            signal,
            body: JSON.stringify({
              text: text.slice(0, 750),
              language_code: lang === 'english' ? 'en-IN' : 'hi-IN',
              model: 'bulbul:v4-flash',
              speaker: lang === 'hindi' ? 'kavya_hi_conversational' : 'ishita_enhi_companion',
              pace: 1.02,
              speech_sample_rate: 24000,
            }),
          });
          if (signal?.aborted) return;
          if (res.ok) {
            const data = await res.json();
            const b64 = data?.audios?.[0];
            if (b64) {
              const audio = new Audio(`data:audio/wav;base64,${b64}`);
              audioRef.current = audio;
              audio.onended = () => setStatus(micOnRef.current ? 'LISTENING' : 'IDLE');
              audio.onerror = () => speakBrowserFallback(text, lang);
              await audio.play();
              return;
            }
          } else {
            console.warn('Sarvam TTS returned status:', res.status);
          }
        } catch (err) {
          if ((err as Error)?.name === 'AbortError') return;
          console.warn('Sarvam TTS fallback to browser voice:', err);
        }
      }

      if (!signal?.aborted) {
        speakBrowserFallback(text, lang);
      }
    },
    [stopAllAudio, speakBrowserFallback]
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
        if (!voiceEnabledRef.current) {
          setStatus(micOnRef.current ? 'LISTENING' : 'IDLE');
        }
      } else {
        setDisplayedText(fullText.slice(0, idx));
      }
    }, 14);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [fullText]);

  const askSarvamLLM = useCallback(
    async (
      query: string,
      systemPrompt: string,
      signal: AbortSignal
    ): Promise<{ text: string; modelUsed: string } | null> => {
      const sarvamKey = import.meta.env.VITE_SARVAM_API_KEY as string | undefined;
      if (!sarvamKey) return null;

      const models = ['sarvam-105b-conversations', 'sarvam-105b'];
      for (const model of models) {
        try {
          const res = await fetch(`${SARVAM_BASE}/v2/chat/completions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'api-subscription-key': sarvamKey,
            },
            signal,
            body: JSON.stringify({
              model,
              temperature: 0.6,
              max_tokens: 240,
              messages: [
                { role: 'system', content: systemPrompt },
                ...historyRef.current.slice(-4),
                { role: 'user', content: query },
              ],
            }),
          });
          if (signal.aborted) return null;
          if (!res.ok) {
            console.warn(`Sarvam LLM (${model}) status:`, res.status);
            continue;
          }
          const data = await res.json();
          const content = data?.choices?.[0]?.message?.content;
          if (typeof content === 'string' && content.trim()) {
            const clean = content
              .replace(/<think>[\s\S]*?<\/think>/g, '')
              .replace(/[*#`]/g, '')
              .trim();
            if (clean) return { text: clean, modelUsed: 'SARVAM + RAG' };
          }
        } catch (err) {
          if ((err as Error)?.name === 'AbortError') return null;
          console.warn(`Sarvam LLM (${model}) error:`, err);
        }
      }
      return null;
    },
    []
  );

  const askGeminiFallback = useCallback(
    async (
      query: string,
      systemPrompt: string,
      signal: AbortSignal
    ): Promise<{ text: string; modelUsed: string } | null> => {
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
            signal,
            body: JSON.stringify({
              contents: [
                { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser asks: ${query}` }] },
              ],
            }),
          }
        );
        if (signal.aborted) return null;
        if (!res.ok) {
          console.warn('Gemini fallback status:', res.status);
          return null;
        }
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === 'string' && text.trim()) {
          return { text: text.replace(/[*#`]/g, '').trim(), modelUsed: 'GEMINI + RAG' };
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return null;
        console.warn('Gemini fallback error:', err);
      }
      return null;
    },
    []
  );

  const askClone = useCallback(
    async (query: string) => {
      const cleaned = query.trim();
      if (!cleaned) return;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      playClick(620);
      setInput('');
      setInterimText('');
      setStatus('THINKING');
      stopAllAudio();

      const lang = detectLanguage(cleaned);
      const chunks = retrieveRagContext(cleaned, 4);
      setRagCount(chunks.length);

      // Auto-redirect on walkthrough requests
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
          ? 'The user spoke/wrote in Hindi (Devanagari). Reply naturally in clear, polite, intelligent Hindi with standard English technical terms (like RAG, API, Big-O, Docker, FastAPI).'
          : lang === 'hinglish'
          ? 'The user spoke/wrote in Hinglish (Roman Hindi + English). Reply in natural, conversational, everyday Hinglish—calm, smart, confident, and articulate. Do NOT use forced Gen-Z slang (avoid "no cap", "lowkey", "cook", "fod ke", "rizz", etc.).'
          : 'The user spoke/wrote in English. Reply in crisp, warm, articulate engineering English—confident, grounded, and technically sharp. Do NOT use Gen-Z slang (avoid "no cap", "lowkey", "slay", "vibes", "cook", etc.).';

      const walkthroughNote = target
        ? `NOTE: You just opened the "${target.title}" case study page (${target.route}) behind this terminal. Briefly mention you pulled it up and walk through the architecture clearly.`
        : '';

      const systemPrompt = [
        `You are Tyagi, the female AI clone of ${PROFILE.name} (${PROFILE.titleLine}).`,
        `Tone: Natural, warm, confident, sharp AI engineer. Speak like a thoughtful builder talking directly to a recruiter, founder, or fellow engineer—never slangy or exaggerated.`,
        `Technical depth: Strong across AI/ML, RAG, Vector DBs, MCP, multi-agent systems, FastAPI, Docker/k3s, cloud, AND DSA (C++, Big-O time/space complexity, graphs, dynamic programming, trees, sliding window). Always prioritize fundamentals before blind LLM API calls.`,
        langRule,
        walkthroughNote,
        `Ground all claims about Sneha, her skills, and her projects strictly in the retrieved RAG context below. For general tech or DSA questions, explain clearly and concisely with real complexity/architecture details.`,
        `Format: 2–3 clear spoken sentences in plain text only (no markdown, no bullets, no asterisks).`,
        `\n--- RETRIEVED RAG CONTEXT ---\n${ragContextBlock}`,
      ]
        .filter(Boolean)
        .join('\n');

      const sarvamRes = await askSarvamLLM(cleaned, systemPrompt, controller.signal);
      if (controller.signal.aborted) return;

      const finalRes =
        sarvamRes ||
        (await askGeminiFallback(cleaned, systemPrompt, controller.signal)) || {
          text: getLocalFallbackAnswer(cleaned, lang),
          modelUsed: 'LOCAL RAG',
        };
      if (controller.signal.aborted) return;

      setEngineLabel(finalRes.modelUsed);
      historyRef.current = [
        ...historyRef.current.slice(-4),
        { role: 'user', content: cleaned },
        { role: 'assistant', content: finalRes.text },
      ];

      setStatus('SPEAKING');
      setFullText(finalRes.text);
      void speak(finalRes.text, lang, controller.signal);
    },
    [playClick, stopAllAudio, navigate, askSarvamLLM, askGeminiFallback, speak]
  );

  // Persistent Hands-Free Mic with True Barge-In
  const startContinuousMic = useCallback(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setMicOn(false);
      setStatus('IDLE');
      setFullText(
        'Microphone speech recognition is not supported in this browser. Please type your question below or try Chrome/Edge.'
      );
      return;
    }

    try {
      const rec = new SR();
      rec.lang = 'en-IN';
      rec.continuous = true;
      rec.interimResults = true;
      recognitionRef.current = rec;

      rec.onresult = (event) => {
        let interim = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const item = event.results[i];
          const text = item[0]?.transcript || '';
          if (item.isFinal) finalTranscript += text;
          else interim += text;
        }

        const meaningfulInterim = interim.trim();
        if (meaningfulInterim.length >= 2) {
          // True barge-in: cut off current speech/LLM the instant user starts talking
          if (statusRef.current === 'SPEAKING' || statusRef.current === 'THINKING') {
            interruptForBargeIn();
          }
          setInterimText(meaningfulInterim);
        }

        const cleanedFinal = finalTranscript.trim();
        if (cleanedFinal.length >= 2) {
          setInterimText('');
          void askClone(cleanedFinal);
        }
      };

      rec.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          setMicOn(false);
          setStatus('IDLE');
          setFullText('Microphone permission was denied. Please allow mic access in your browser.');
        }
      };

      rec.onend = () => {
        // Keep listening automatically while MIC ON is active
        if (micOnRef.current) {
          try {
            rec.start();
          } catch {
            // already restarting
          }
        }
      };

      rec.start();
      setMicOn(true);
      if (statusRef.current === 'IDLE') setStatus('LISTENING');
    } catch {
      setMicOn(false);
    }
  }, [interruptForBargeIn, askClone]);

  const stopContinuousMic = useCallback(() => {
    micOnRef.current = false;
    setMicOn(false);
    setInterimText('');
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (statusRef.current === 'LISTENING') setStatus('IDLE');
  }, []);

  const toggleMic = () => {
    playClick(580);
    if (micOn) {
      stopContinuousMic();
    } else {
      startContinuousMic();
    }
  };

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      stopContinuousMic();
      stopAllAudio();
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [stopContinuousMic, stopAllAudio]);

  const wrapperClass =
    mode === 'overlay'
      ? 'fixed inset-0 lg:left-[252px] z-50 flex flex-col justify-between bg-black'
      : 'absolute inset-0 z-20 flex flex-col justify-between bg-black';

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerTargetRef.current = {
      nx: (e.clientX - rect.left) / rect.width - 0.5,
      ny: (e.clientY - rect.top) / rect.height - 0.5,
    };
  };

  return (
    <div
      className={`${wrapperClass} animate-fade-in-up`}
      role="dialog"
      aria-label="Talk to Sneha's AI clone"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerTargetRef.current = { nx: 0, ny: 0 };
      }}
    >
      {/* Persistent Top Utility Bar matching brandon.wtf */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <div className="flex items-center gap-4">
          {/* Strictly controls background ambient sound */}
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

          {/* Independent clone voice mute/unmute */}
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
              stopContinuousMic();
              stopAllAudio();
              setCloneOpen(false);
            }}
            className="inline-flex items-center gap-2 bg-white px-4 py-2 font-mono text-[11px] font-medium tracking-[0.1em] text-[#0A0B0D] transition-colors hover:bg-zinc-200"
          >
            <span>GET IN TOUCH</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Center Iridescent 3D Sculpted AI Head (pure black + organic human movement) */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-4">
        <div ref={headWrapRef} className="relative flex items-center justify-center will-change-transform">
          <img
            src="/clone-head.png"
            alt="Sneha Tyagi iridescent 3D AI clone head"
            className={`relative h-[250px] w-[250px] select-none object-contain mix-blend-lighten transition-opacity duration-300 sm:h-[340px] sm:w-[340px] lg:h-[400px] lg:w-[400px] ${
              status === 'THINKING' ? 'opacity-80' : 'opacity-100'
            }`}
          />
        </div>

        {/* Live barge-in transcript indicator */}
        {interimText && (
          <div className="mt-2 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-4 py-1 font-mono text-[11px] text-emerald-200">
            Hearing: &ldquo;{interimText}&rdquo;
          </div>
        )}

        {/* Auto-Redirect Walkthrough Pill */}
        {walkthroughTarget && (
          <button
            type="button"
            onClick={() => {
              stopContinuousMic();
              setCloneOpen(false);
            }}
            className="mt-2 inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-blue-500/15 px-3.5 py-1.5 font-mono text-[11px] text-blue-200 transition-colors hover:bg-blue-500/25"
          >
            <span>Opened {walkthroughTarget.title} case study behind this terminal</span>
            <ExternalLink className="h-3 w-3" />
            <span className="underline">View page</span>
          </button>
        )}

        {/* Slash-Command Chips */}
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
                    : status === 'LISTENING'
                    ? 'bg-amber-400 animate-pulse'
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

          {/* Input Box + Explicit Always-Visible MIC ON/OFF Button */}
          <div className="flex w-full items-center gap-2.5 md:w-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askClone(input);
              }}
              className="flex flex-1 items-center gap-2 border border-white/25 bg-[#0E1013] px-3 py-2 md:w-[280px]"
            >
              <span className="font-mono text-[13px] text-zinc-400">&gt;</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={micOn ? 'listening… or type' : 'English / Hindi / Hinglish…'}
                className="w-full bg-transparent font-mono text-[13px] text-white placeholder-zinc-500 focus:outline-none"
                aria-label="Ask Tyagi's clone a question"
              />
              {input.trim() && (
                <button
                  type="submit"
                  aria-label="Send message"
                  className="flex items-center gap-1 rounded border border-white/20 bg-white/10 px-2 py-1 font-mono text-[10px] tracking-[0.1em] text-white hover:bg-white/20"
                >
                  <Send className="h-3 w-3" />
                </button>
              )}
            </form>

            {/* Always-Visible Mic ON/OFF Toggle (supports barge-in!) */}
            <button
              type="button"
              onClick={toggleMic}
              aria-pressed={micOn}
              aria-label={micOn ? 'Turn microphone off' : 'Turn microphone on'}
              className={`flex shrink-0 items-center gap-1.5 border px-3 py-2.5 font-mono text-[11px] tracking-[0.1em] transition-colors ${
                micOn
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/25 bg-[#0E1013] text-zinc-300 hover:border-white/50 hover:text-white'
              }`}
            >
              {micOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
              <span>{micOn ? 'MIC ON' : 'MIC OFF'}</span>
            </button>
          </div>

          {/* Circular Close Button */}
          <div className="flex flex-row items-center gap-3 md:flex-col md:gap-1.5">
            <button
              type="button"
              onClick={() => {
                playClick(420);
                stopContinuousMic();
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
