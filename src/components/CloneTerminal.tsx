import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mic, MicOff, X, Send, Volume2, VolumeX, ArrowRight, ExternalLink } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { HeroWaveCanvas } from './HeroWaveCanvas';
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
    return 'Hi! Yeh Tyagi ka AI clone hai. Tyagi ne 11th mein PCB liya tha, phir 12th mein 2 mahine mein CBSE Math clear karke CS aur AI Engineering join kiya. AudioTruth, DocuQuery (AWS + k3s), Guava MCP, aur code-red sab Tyagi ne end-to-end build kiya hai. Kis project ya skill ke baare mein jaanna hai?';
  }
  if (q.includes('dsa') || q.includes('leetcode') || q.includes('algorithm')) {
    return lang === 'hinglish'
      ? 'Tyagi ke DSA fundamentals strong hain—GitHub pe C++ mein Leetcode_c- archive maintained hai. Arrays, Sliding Window, Two Pointers, Trees, Graphs (BFS, DFS, Dijkstra, DSU), aur DP memoization se tabulation tak, Tyagi hamesha pehle Big-O time aur space complexity analyze karti hai.'
      : 'Tyagi maintains a consistent C++ LeetCode archive (Leetcode_c-). Tyagi works confidently across arrays, sliding window, two pointers, trees, graphs (BFS, DFS, Dijkstra, topological sort, DSU), and dynamic programming—always analyzing Big-O time and space complexity first.';
  }
  if (q.includes('short version')) {
    return 'This is Tyagi’s AI clone. Tyagi is a 3rd-year CS (AI) student in Bengaluru who pivoted from pre-med PCB by clearing CBSE Math in two months. Tyagi builds real-time voice agents, AudioTruth, DocuQuery on AWS/k3s, Guava MCP, and code-red.';
  }
  if (q.includes('superpower')) {
    return 'Tyagi’s superpowers are fast learning, fundamentals-first thinking, and end-to-end execution. Instead of calling an LLM API blindly, Tyagi solves what can be done deterministically with DSP, ASTs, caching, and classical ML first.';
  }
  if (lang === 'hindi') {
    return chunks[0]?.content || PROFILE.heroStatement;
  }
  if (lang === 'hinglish') {
    return `Seedha bataun to: ${chunks[0]?.content || PROFILE.heroStatement}`;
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
  const [micHint, setMicHint] = useState<string>('');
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
    `Clone loaded. RAG index synced. Ask about Tyagi in English, Hindi, or Hinglish—try "walk me through AudioTruth" or click MIC ON for live barge-in conversation.`
  );
  const [displayedText, setDisplayedText] = useState('');
  const [input, setInput] = useState('');

  // Refs for stiff body, neck/eyes cursor tracking, speaking-only head motion & lips
  const neckRef = useRef<HTMLDivElement | null>(null);
  const headSpeakRef = useRef<HTMLDivElement | null>(null);
  const mouthRef = useRef<HTMLDivElement | null>(null);
  const eyeLeftRef = useRef<HTMLSpanElement | null>(null);
  const eyeRightRef = useRef<HTMLSpanElement | null>(null);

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

  // Animation loop:
  // - Body stays completely stiff (ZERO vertical float)
  // - Neck smoothly rotates to track cursor, eyes subtly follow gaze
  // - Head itself stays STILL when idle, and ONLY moves subtly while SPEAKING
  // - Lips articulate rhythmically while SPEAKING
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
      cur.nx += (tgt.nx - cur.nx) * 0.08;
      cur.ny += (tgt.ny - cur.ny) * 0.08;

      // Neck tracks cursor around bottom neck pivot — body stays stiff, zero floating
      const neckYaw = cur.nx * 14;
      const neckPitch = -cur.ny * 8;
      const neckRoll = cur.nx * 2.5;
      if (neckRef.current) {
        neckRef.current.style.transform = `perspective(950px) rotateY(${neckYaw.toFixed(2)}deg) rotateX(${neckPitch.toFixed(2)}deg) rotateZ(${neckRoll.toFixed(2)}deg)`;
      }

      // Eyes follow cursor subtly
      const eyeX = cur.nx * 4.5;
      const eyeY = cur.ny * 2.6;
      const eyeTransform = `translate(${eyeX.toFixed(2)}px, ${eyeY.toFixed(2)}px)`;
      if (eyeLeftRef.current) eyeLeftRef.current.style.transform = eyeTransform;
      if (eyeRightRef.current) eyeRightRef.current.style.transform = eyeTransform;

      // Head stays STILL unless SPEAKING
      const isSpeaking = statusRef.current === 'SPEAKING';
      if (headSpeakRef.current) {
        if (isSpeaking) {
          const nodX = Math.sin(t * 5.8) * 2.2 + Math.sin(t * 2.9) * 1.1;
          const nodY = Math.cos(t * 3.4) * 1.8;
          const nodZ = Math.sin(t * 2.1) * 0.9;
          headSpeakRef.current.style.transform = `rotateX(${nodX.toFixed(2)}deg) rotateY(${nodY.toFixed(2)}deg) rotateZ(${nodZ.toFixed(2)}deg)`;
        } else {
          headSpeakRef.current.style.transform = 'rotateX(0deg) rotateY(0deg) rotateZ(0deg)';
        }
      }

      // Lip articulation matching human speech rhythm (closed when silent)
      if (mouthRef.current) {
        if (isSpeaking) {
          const syllable = Math.abs(Math.sin(t * 11.5)) * 0.65 + Math.abs(Math.sin(t * 6.3)) * 0.35;
          const openH = 2 + syllable * 10;
          const openW = 30 - syllable * 6;
          mouthRef.current.style.height = `${openH.toFixed(1)}px`;
          mouthRef.current.style.width = `${openW.toFixed(1)}px`;
          mouthRef.current.style.opacity = `${(0.45 + syllable * 0.45).toFixed(2)}`;
        } else {
          mouthRef.current.style.height = '2px';
          mouthRef.current.style.width = '28px';
          mouthRef.current.style.opacity = '0.0';
        }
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
    if (now - lastBargeAtRef.current < 280) return;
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
          }
        } catch (err) {
          if ((err as Error)?.name === 'AbortError') return;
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
              temperature: 0.55,
              max_tokens: 240,
              messages: [
                { role: 'system', content: systemPrompt },
                ...historyRef.current.slice(-4),
                { role: 'user', content: query },
              ],
            }),
          });
          if (signal.aborted) return null;
          if (!res.ok) continue;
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
        if (!res.ok) return null;
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === 'string' && text.trim()) {
          return { text: text.replace(/[*#`]/g, '').trim(), modelUsed: 'GEMINI + RAG' };
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return null;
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
          ? 'The user spoke/wrote in Hindi (Devanagari). Reply clearly in natural Hindi with standard English tech terms (RAG, API, Big-O, Docker).'
          : lang === 'hinglish'
          ? 'The user spoke/wrote in Hinglish. Reply in calm, natural everyday Hinglish—no forced Gen-Z slang.'
          : 'The user spoke/wrote in English. Reply in crisp, warm, articulate engineering English—no Gen-Z slang.';

      const walkthroughNote = target
        ? `NOTE: You just opened the "${target.title}" case study page (${target.route}) behind this terminal. Mention that you pulled up ${target.title} for them and walk through how Tyagi built it.`
        : '';

      const systemPrompt = [
        `CRITICAL IDENTITY RULE: You are an AI clone representing ${PROFILE.name}, whose nickname is "Tyagi".`,
        `ALWAYS refer to ${PROFILE.name} in the THIRD PERSON as "Tyagi" (NEVER say "I built", "I studied", "my project", or "I am Sneha"). Example: "Tyagi built AudioTruth...", "Tyagi cleared CBSE Math in two months..."`,
        `Tone: Natural, articulate, confident, calm AI engineer. No slang, no exaggerated hype.`,
        `Technical depth: Fluent in AI/ML, RAG, Vector DBs, MCP, multi-agent systems, FastAPI, Docker/k3s, cloud, and DSA (C++, Big-O complexity, graphs, DP, trees).`,
        langRule,
        walkthroughNote,
        `Ground every claim about Tyagi strictly in the retrieved RAG context below.`,
        `Format: 2–3 clear spoken sentences, plain text only (no markdown, no bullets, no asterisks).`,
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

  // Persistent hands-free microphone with true barge-in
  const startContinuousMic = useCallback(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setMicHint('Browser does not support SpeechRecognition (use Chrome or Edge).');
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
          micOnRef.current = false;
          setMicHint('Mic blocked — allow microphone access in browser address bar.');
          setStatus('IDLE');
        } else if (e.error && e.error !== 'no-speech' && e.error !== 'aborted') {
          setMicHint(`Mic error: ${e.error}`);
        }
      };

      rec.onend = () => {
        if (micOnRef.current) {
          window.setTimeout(() => {
            if (!micOnRef.current) return;
            try {
              rec.start();
            } catch {
              // ignore restart race
            }
          }, 150);
        }
      };

      rec.start();
      setMicHint('');
      setMicOn(true);
      micOnRef.current = true;
      if (statusRef.current === 'IDLE') setStatus('LISTENING');
    } catch (err) {
      setMicHint(`Could not start mic: ${(err as Error)?.message || 'unknown error'}`);
      setMicOn(false);
    }
  }, [interruptForBargeIn, askClone]);

  const stopContinuousMic = useCallback(() => {
    micOnRef.current = false;
    setMicOn(false);
    setInterimText('');
    setMicHint('');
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
    if (micOn) stopContinuousMic();
    else startContinuousMic();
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
      ? 'fixed inset-0 lg:left-[252px] z-50 flex flex-col justify-between bg-[#08090A]'
      : 'absolute inset-0 z-20 flex flex-col justify-between bg-[#08090A]';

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
      className={`${wrapperClass} animate-fade-in-up overflow-hidden`}
      role="dialog"
      aria-label="Talk to Tyagi's AI clone"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerTargetRef.current = { nx: 0, ny: 0 };
      }}
    >
      {/* Keep the star & wave background ON behind the agent */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <HeroWaveCanvas intense />
      </div>

      {/* Persistent Top Utility Bar */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <div className="flex items-center gap-4">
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

      {/* Center Clone — Stiff body anchored at neck, NO rectangular background box */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-4">
        <div
          className="relative flex items-center justify-center"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 68% 76% at 50% 48%, black 58%, transparent 100%)',
            maskImage:
              'radial-gradient(ellipse 68% 76% at 50% 48%, black 58%, transparent 100%)',
          }}
        >
          {/* Neck rotation wrapper: anchored at base of neck so body stays stiff */}
          <div
            ref={neckRef}
            className="relative will-change-transform"
            style={{ transformOrigin: '50% 90%' }}
          >
            {/* Head speaking wrapper: stays STILL unless SPEAKING */}
            <div
              ref={headSpeakRef}
              className="relative will-change-transform"
              style={{ transformOrigin: '50% 72%' }}
            >
              <img
                src="/clone-head.png"
                alt="Tyagi iridescent 3D AI clone"
                className="relative h-[260px] w-[260px] select-none object-contain mix-blend-screen sm:h-[340px] sm:w-[340px] lg:h-[400px] lg:w-[400px]"
              />

              {/* Subtle gaze-tracking eye highlights */}
              <div
                className="pointer-events-none absolute left-[38%] top-[43%] flex h-3 w-3 items-center justify-center"
                aria-hidden="true"
              >
                <span
                  ref={eyeLeftRef}
                  className="h-1.5 w-1.5 rounded-full bg-cyan-200/70 blur-[0.8px] transition-transform duration-75"
                />
              </div>
              <div
                className="pointer-events-none absolute left-[59%] top-[43%] flex h-3 w-3 items-center justify-center"
                aria-hidden="true"
              >
                <span
                  ref={eyeRightRef}
                  className="h-1.5 w-1.5 rounded-full bg-cyan-200/70 blur-[0.8px] transition-transform duration-75"
                />
              </div>

              {/* Subtle lip articulation bar synced with speaking cadence */}
              <div
                className="pointer-events-none absolute left-1/2 top-[67.5%] -translate-x-1/2 -translate-y-1/2"
                aria-hidden="true"
              >
                <div
                  ref={mouthRef}
                  className="rounded-full bg-gradient-to-b from-cyan-100/80 via-black/90 to-emerald-200/50 transition-opacity duration-150"
                  style={{ height: '2px', width: '28px', opacity: 0 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Barge-In Transcript or Mic Error */}
        {interimText && (
          <div className="mt-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-1 font-mono text-[11px] text-emerald-200 backdrop-blur-sm">
            Hearing: &ldquo;{interimText}&rdquo;
          </div>
        )}
        {micHint && (
          <div className="mt-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-4 py-1 font-mono text-[11px] text-amber-200 backdrop-blur-sm">
            {micHint}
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
            className="mt-2 inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-blue-500/15 px-3.5 py-1.5 font-mono text-[11px] text-blue-200 backdrop-blur-sm transition-colors hover:bg-blue-500/25"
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
              className="rounded border border-white/10 bg-[#14161A]/85 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 backdrop-blur-sm transition-all hover:border-white/30 hover:bg-[#1B1E24] hover:text-white"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Terminal Bar */}
      <div className="relative z-10 border-t border-white/10 bg-[#08090A]/85 px-6 py-6 backdrop-blur-md lg:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 md:flex-row md:items-center md:justify-between">
          {/* Output Area */}
          <div className="flex-1 md:pr-6">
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
              <span>TYAGI&apos;S CLONE / {status}</span>
            </div>
            <p className="min-h-[3.2rem] font-mono text-[15px] leading-[1.5] text-zinc-100 sm:text-[17px]">
              {displayedText}
              <span className="caret-blink ml-0.5 inline-block h-[1em] w-[2px] align-middle bg-white" />
            </p>
          </div>

          {/* Input Box + Big Always-Visible MIC ON/OFF Button */}
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center md:w-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askClone(input);
              }}
              className="flex flex-1 items-center gap-2 border border-white/25 bg-[#0E1013] px-3 py-2.5 sm:w-[270px]"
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

            <button
              type="button"
              onClick={toggleMic}
              aria-pressed={micOn}
              aria-label={micOn ? 'Turn microphone off' : 'Turn microphone on'}
              className={`flex shrink-0 items-center justify-center gap-2 rounded border px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.12em] transition-all ${
                micOn
                  ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.28)]'
                  : 'border-white/40 bg-white/10 text-white hover:border-white hover:bg-white/20'
              }`}
            >
              {micOn ? <Mic className="h-4 w-4 animate-pulse" /> : <MicOff className="h-4 w-4" />}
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
