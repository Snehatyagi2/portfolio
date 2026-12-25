import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mic, MicOff, X, Send, Volume2, VolumeX, ArrowRight, ExternalLink } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { HeroWaveCanvas } from './HeroWaveCanvas';
import { encodeWav } from '../utils/wavEncoder';
import {
  detectLanguage,
  detectProjectWalkthrough,
  retrieveRagContext,
  type ProjectWalkthroughTarget,
} from '../utils/cloneRag';

interface CloneTerminalProps {
  mode: 'overlay' | 'hero';
}

const RANDOM_FACTS = [
  'Fun fact: Tyagi cleared CBSE Math in two months just to unlock AI engineering—most people take two months just to pick a VS Code theme.',
  'Fun fact: the first computer bug was literally a moth stuck in a relay in 1947. Tyagi prefers debugging fewer moths and more RAG pipelines.',
  'Fun fact: an O(n log n) sort on one million items takes around twenty million ops; O(n squared) takes a trillion. Big-O is basically self-defense.',
  'Fun fact: Guava exists because Tyagi got tired of paying LLM token rent for files an AST parser can trim for zero cost.',
  'Fun fact: AudioTruth was inspired while teaching kids about sound waves—proving explaining basics out loud catches what benchmarks miss.',
  'Fun fact: a human blinks roughly fifteen times a minute. Even chrome clones try to keep up.',
];

function buildIntroMonologue(): string {
  const fact = RANDOM_FACTS[Math.floor(Math.random() * RANDOM_FACTS.length)];
  return `This is Tyagi's clone—built from her code, her stack, and a calm amount of caffeine. I can walk you through her projects like AudioTruth or DocuQuery, break down her DSA and AI fundamentals, answer in English, Hindi, or Hinglish, and handle interruptions without taking it personally. ${fact} Ask away.`;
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
  const { setCloneOpen, setResumeOpen, setDeckOpen, soundOn, toggleSound, playClick, pendingIntro } =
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
  const introTextRef = useRef<string>(pendingIntro || buildIntroMonologue());
  const [fullText, setFullText] = useState(introTextRef.current);
  const [displayedText, setDisplayedText] = useState('');
  const [input, setInput] = useState('');

  const pointerTargetRef = useRef({ nx: 0, ny: 0 });
  const pointerSmoothRef = useRef({ nx: 0, ny: 0 });
  const neckLayerRef = useRef<HTMLDivElement | null>(null);
  const faceLayerRef = useRef<HTMLDivElement | null>(null);
  const mouthLayerRef = useRef<HTMLDivElement | null>(null);
  const leftLidRef = useRef<HTMLDivElement | null>(null);
  const rightLidRef = useRef<HTMLDivElement | null>(null);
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
  const lastSpokenTextRef = useRef('');
  const lastSpokeEndedAtRef = useRef(0);
  const restartMicTimerRef = useRef<number | null>(null);
  const lastBargeAtRef = useRef(0);
  const vadStreamRef = useRef<MediaStream | null>(null);
  const vadCtxRef = useRef<AudioContext | null>(null);
  const vadRafRef = useRef<number | null>(null);
  const pcmNodeRef = useRef<ScriptProcessorNode | null>(null);
  const pcmSamplesRef = useRef<Float32Array[]>([]);
  const pcmSampleRateRef = useRef<number>(44100);
  const micLevelBarRef = useRef<HTMLDivElement | null>(null);
  const isRecordingUtteranceRef = useRef(false);
  const sttBusyRef = useRef(false);
  const askCloneRef = useRef<(query: string) => Promise<void>>(async () => {});
  const finishUtteranceRef = useRef<() => void>(() => {});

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

  // Natural 3-layer human motion loop:
  // - Shoulders layer stays 100% STILL (zero movement, zero floating)
  // - Neck layer smoothly tracks cursor yaw/tilt
  // - Face/head layer nods & tilts naturally while SPEAKING + tracks cursor softly when idle
  // - Lips articulate with multi-harmonic syllable cadence while SPEAKING
  // - Eyelids blink naturally every 2–4 seconds
  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    let blinkVal = 0;
    let blinkStart = -1;
    let doubleBlink = false;
    let nextBlink = performance.now() + 2300 + Math.random() * 1400;

    const animate = (now: number) => {
      const t = (now - start) / 1000;
      const cur = pointerSmoothRef.current;
      const tgt = pointerTargetRef.current;
      cur.nx += (tgt.nx - cur.nx) * 0.07;
      cur.ny += (tgt.ny - cur.ny) * 0.07;

      const isSpeaking = statusRef.current === 'SPEAKING';

      // Natural human blink every 2–4s (~155ms close-open)
      if (blinkStart < 0 && now >= nextBlink) {
        blinkStart = now;
        doubleBlink = Math.random() < 0.18;
      }
      if (blinkStart >= 0) {
        const dt = (now - blinkStart) / 1000;
        if (dt <= 0.155) {
          blinkVal = Math.sin((dt / 0.155) * Math.PI);
        } else {
          blinkVal = 0;
          blinkStart = -1;
          nextBlink = doubleBlink ? now + 200 : now + 2000 + Math.random() * 2000;
          doubleBlink = false;
        }
      }
      if (leftLidRef.current) leftLidRef.current.style.transform = `scaleY(${blinkVal.toFixed(3)})`;
      if (rightLidRef.current) rightLidRef.current.style.transform = `scaleY(${blinkVal.toFixed(3)})`;

      // Neck follows cursor gently (shoulders underneath never move)
      const neckYaw = isSpeaking ? Math.sin(t * 0.9) * 3.0 + cur.nx * 5.0 : cur.nx * 8.5;
      const neckRoll = isSpeaking ? Math.sin(t * 1.4) * 1.2 + cur.nx * 1.4 : cur.nx * 2.2;
      if (neckLayerRef.current) {
        neckLayerRef.current.style.transform = `perspective(900px) rotateY(${neckYaw.toFixed(2)}deg) rotateZ(${neckRoll.toFixed(2)}deg)`;
      }

      // Head/face: calm tracking when idle, subtle human speech cadence while talking
      const headNod = isSpeaking ? Math.sin(t * 4.2) * 2.6 + Math.sin(t * 2.1) * 1.4 : -cur.ny * 4.5;
      const headYaw = isSpeaking ? Math.sin(t * 1.3) * 3.6 + cur.nx * 4.5 : cur.nx * 10.5;
      const headTilt = isSpeaking ? Math.sin(t * 1.75) * 1.9 : cur.nx * 1.6;
      if (faceLayerRef.current) {
        faceLayerRef.current.style.transform = `perspective(900px) rotateX(${headNod.toFixed(2)}deg) rotateY(${headYaw.toFixed(2)}deg) rotateZ(${headTilt.toFixed(2)}deg)`;
      }

      // Lips articulate naturally while speaking, closed cleanly when silent
      if (mouthLayerRef.current) {
        if (isSpeaking) {
          const syllable = Math.max(
            0,
            Math.sin(t * 10.5) * 0.55 + Math.sin(t * 16.2) * 0.25 + Math.sin(t * 4.4) * 0.3
          );
          const openH = 1.5 + syllable * 9.5;
          const openW = 34 - syllable * 6;
          mouthLayerRef.current.style.height = `${openH.toFixed(1)}px`;
          mouthLayerRef.current.style.width = `${openW.toFixed(1)}px`;
          mouthLayerRef.current.style.opacity = `${(0.55 + syllable * 0.42).toFixed(2)}`;
        } else {
          mouthLayerRef.current.style.height = '1px';
          mouthLayerRef.current.style.width = '30px';
          mouthLayerRef.current.style.opacity = '0';
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const pauseRecForSpeaking = useCallback(() => {
    if (restartMicTimerRef.current) {
      window.clearTimeout(restartMicTimerRef.current);
      restartMicTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }
  }, []);

  const resumeRecAfterSpeaking = useCallback(() => {
    lastSpokeEndedAtRef.current = Date.now();
    if (!micOnRef.current || !recognitionRef.current) {
      setStatus('IDLE');
      return;
    }
    setStatus('LISTENING');
    if (restartMicTimerRef.current) window.clearTimeout(restartMicTimerRef.current);
    restartMicTimerRef.current = window.setTimeout(() => {
      if (!micOnRef.current || !recognitionRef.current || statusRef.current === 'SPEAKING') return;
      try {
        recognitionRef.current.start();
      } catch {
        // already running
      }
    }, 500);
  }, []);

  const isEchoOfClone = useCallback((heard: string): boolean => {
    const h = heard.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    const spoken = lastSpokenTextRef.current.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    if (!h || !spoken) return false;
    if (Date.now() - lastSpokeEndedAtRef.current < 1600 && spoken.includes(h)) return true;
    const hWords = h.split(/\s+/).filter((w) => w.length > 2);
    if (hWords.length < 2) return false;
    const sSet = new Set(spoken.split(/\s+/));
    const overlap = hWords.filter((w) => sSet.has(w)).length / hWords.length;
    return overlap >= 0.55;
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
    statusRef.current = 'LISTENING';
    setStatus('LISTENING');
  }, [stopAllAudio]);

  const transcribeWithSarvam = useCallback(async (wavBlob: Blob): Promise<string | null> => {
    const sarvamKey = import.meta.env.VITE_SARVAM_API_KEY as string | undefined;
    if (!sarvamKey || wavBlob.size < 4000) return null;
    try {
      const form = new FormData();
      form.append('file', wavBlob, 'utterance.wav');
      form.append('model', 'saaras:v4');
      form.append('mode', 'codemix');
      form.append('language_code', 'unknown');

      const res = await fetch(`${SARVAM_BASE}/speech-to-text`, {
        method: 'POST',
        headers: {
          'api-subscription-key': sarvamKey,
        },
        body: form,
      });
      if (!res.ok) {
        const errTxt = await res.text();
        console.warn('Sarvam STT status:', res.status, errTxt.slice(0, 120));
        setMicHint(`Sarvam STT error (${res.status}) — please try again.`);
        return null;
      }
      const data = await res.json();
      const transcript = typeof data?.transcript === 'string' ? data.transcript.trim() : '';
      return transcript || null;
    } catch (err) {
      console.warn('Sarvam STT error:', err);
      setMicHint('Could not reach Sarvam STT — check connection.');
      return null;
    }
  }, []);

  const stopVadMonitor = useCallback(() => {
    isRecordingUtteranceRef.current = false;
    pcmSamplesRef.current = [];
    if (pcmNodeRef.current) {
      try {
        pcmNodeRef.current.disconnect();
      } catch {
        // ignore
      }
      pcmNodeRef.current = null;
    }
    if (vadRafRef.current) {
      cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = null;
    }
    if (vadStreamRef.current) {
      vadStreamRef.current.getTracks().forEach((tr) => tr.stop());
      vadStreamRef.current = null;
    }
    if (vadCtxRef.current) {
      void vadCtxRef.current.close();
      vadCtxRef.current = null;
    }
    if (micLevelBarRef.current) micLevelBarRef.current.style.width = '0%';
  }, []);

  const startVadMonitor = useCallback(async () => {
    stopVadMonitor();
    if (!navigator.mediaDevices?.getUserMedia) return;
    const useSarvamStt = Boolean(import.meta.env.VITE_SARVAM_API_KEY);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (!micOnRef.current) {
        stream.getTracks().forEach((tr) => tr.stop());
        return;
      }
      vadStreamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      vadCtxRef.current = ctx;
      pcmSampleRateRef.current = ctx.sampleRate || 44100;

      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);

      // Capture raw PCM Float32 samples so we send a clean 16kHz mono .wav straight to Sarvam saaras:v4
      const proc = ctx.createScriptProcessor(4096, 1, 1);
      src.connect(proc);
      proc.connect(ctx.destination);
      pcmNodeRef.current = proc;

      const preRoll: Float32Array[] = [];
      proc.onaudioprocess = (ev) => {
        if (!micOnRef.current) return;
        const ch = new Float32Array(ev.inputBuffer.getChannelData(0));
        if (isRecordingUtteranceRef.current) {
          pcmSamplesRef.current.push(ch);
        } else {
          preRoll.push(ch);
          if (preRoll.length > 3) preRoll.shift();
        }
      };

      const data = new Uint8Array(analyser.fftSize);
      let loudSince = 0;
      let silenceSince = 0;
      let recStartAt = 0;

      const beginUtterance = () => {
        if (!useSarvamStt || isRecordingUtteranceRef.current || sttBusyRef.current) return;
        // Include pre-roll chunks so the first syllable of a barge-in is never clipped
        pcmSamplesRef.current = preRoll.slice();
        preRoll.length = 0;
        isRecordingUtteranceRef.current = true;
        recStartAt = performance.now();
        silenceSince = 0;
        setInterimText('Listening (Sarvam saaras:v4)…');
      };

      const finishUtterance = async () => {
        if (!isRecordingUtteranceRef.current) return;
        isRecordingUtteranceRef.current = false;
        const captured = pcmSamplesRef.current;
        pcmSamplesRef.current = [];
        if (!micOnRef.current || captured.length < 3) {
          setInterimText('');
          return;
        }
        const wavBlob = encodeWav(captured, pcmSampleRateRef.current, 16000);
        sttBusyRef.current = true;
        setInterimText('Transcribing with Sarvam…');
        const text = await transcribeWithSarvam(wavBlob);
        sttBusyRef.current = false;
        if (!text) {
          setInterimText('Didn’t catch that — speak closer or click MIC to retry.');
          window.setTimeout(() => {
            if (micOnRef.current && !sttBusyRef.current && !isRecordingUtteranceRef.current) {
              setInterimText('');
            }
          }, 2200);
          return;
        }
        if (isEchoOfClone(text)) {
          setInterimText('');
          return;
        }
        setInterimText(`Heard: "${text}"`);
        void askCloneRef.current(text);
      };

      finishUtteranceRef.current = () => {
        void finishUtterance();
      };

      const tick = () => {
        if (!micOnRef.current) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        const now = performance.now();

        if (micLevelBarRef.current) {
          micLevelBarRef.current.style.width = `${Math.min(100, rms * 650).toFixed(0)}%`;
        }

        // Hardware-AEC-filtered human voice spike triggers instant barge-in while clone speaks or thinks
        if (statusRef.current === 'SPEAKING' || statusRef.current === 'THINKING') {
          if (rms > 0.032) {
            if (!loudSince) loudSince = now;
            else if (now - loudSince > 140) {
              loudSince = 0;
              interruptForBargeIn();
              statusRef.current = 'LISTENING';
              if (useSarvamStt) beginUtterance();
              else {
                try {
                  recognitionRef.current?.start();
                } catch {
                  // already active
                }
              }
            }
          } else {
            loudSince = 0;
          }
        } else if (useSarvamStt && (statusRef.current === 'LISTENING' || statusRef.current === 'IDLE')) {
          if (!isRecordingUtteranceRef.current) {
            if (rms > 0.015 && !sttBusyRef.current) {
              setStatus('LISTENING');
              beginUtterance();
            }
          } else {
            if (rms > 0.012) {
              silenceSince = 0;
            } else if (!silenceSince) {
              silenceSince = now;
            }
            const timedOut = now - recStartAt > 10000;
            const spokeAndPaused = silenceSince > 0 && now - silenceSince > 900;
            if (timedOut || spokeAndPaused) {
              void finishUtterance();
            }
          }
        }

        vadRafRef.current = requestAnimationFrame(tick);
      };
      vadRafRef.current = requestAnimationFrame(tick);
    } catch {
      setMicHint('Microphone permission denied or unavailable.');
      setMicOn(false);
      micOnRef.current = false;
    }
  }, [stopVadMonitor, interruptForBargeIn, transcribeWithSarvam, isEchoOfClone]);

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
        const isNotFemale = (name: string) =>
          !/zira|aria|jenny|neerja|swara|heera|samantha|victoria|karen|susan|hazel|catherine|kalpana|lekha|female|^google us english$/i.test(
            name
          );
        const maleVoice =
          voices.find((v) =>
            lang === 'hindi'
              ? /hi-IN|hindi/i.test(`${v.name} ${v.lang}`) &&
                /madhur|prabhat|ravi|hemant|male/i.test(v.name) &&
                isNotFemale(v.name)
              : /google uk english male|microsoft david|microsoft mark|microsoft george|microsoft ravi|microsoft prabhat|rishi|daniel|alex|fred|male/i.test(
                  v.name
                ) && isNotFemale(v.name)
          ) ||
          voices.find((v) => /^en/i.test(v.lang) && isNotFemale(v.name)) ||
          voices.find((v) => /^en/i.test(v.lang));
        if (maleVoice) utter.voice = maleVoice;
        utter.lang = lang === 'hindi' ? 'hi-IN' : 'en-GB';
        utter.rate = 0.88;
        utter.pitch = 0.72;
        utter.onend = () => resumeRecAfterSpeaking();
        utter.onerror = () => resumeRecAfterSpeaking();
        window.speechSynthesis.resume();
        window.speechSynthesis.speak(utter);
        window.speechSynthesis.resume();
      } catch {
        resumeRecAfterSpeaking();
      }
    },
    [resumeRecAfterSpeaking]
  );

  const speak = useCallback(
    async (
      text: string,
      lang: 'hindi' | 'hinglish' | 'english',
      signal?: AbortSignal,
      _instantLocal = false
    ) => {
      stopAllAudio();
      lastSpokenTextRef.current = text;
      pauseRecForSpeaking();

      if (!voiceEnabledRef.current) {
        resumeRecAfterSpeaking();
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
              model: 'bulbul:v3',
              speaker: 'aditya',
              pace: 0.92,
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
              audio.onended = () => resumeRecAfterSpeaking();
              audio.onerror = () => speakBrowserFallback(text, lang);
              await audio.play();
              return;
            }
          }
        } catch (err) {
          if ((err as Error)?.name === 'AbortError') return;
          console.warn('Sarvam TTS fallback:', err);
        }
      }

      if (!signal?.aborted) {
        speakBrowserFallback(text, lang);
      }
    },
    [stopAllAudio, pauseRecForSpeaking, resumeRecAfterSpeaking, speakBrowserFallback]
  );

  // Typewriter animation paced to stay synced with spoken calm male voice
  useEffect(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setDisplayedText('');
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      idx += 1;
      if (idx >= fullText.length) {
        setDisplayedText(fullText);
        if (timerRef.current) window.clearInterval(timerRef.current);
        if (!voiceEnabledRef.current) {
          setStatus(micOnRef.current ? 'LISTENING' : 'IDLE');
        }
      } else {
        setDisplayedText(fullText.slice(0, idx));
      }
    }, 34);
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

      const models = ['sarvam-105b-conversations'];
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
              temperature: 0.35,
              max_tokens: 200,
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
        `Tone: Calm, heavy, deadpan-witty, dry sense of humor. Understated, composed, never loud or hyped—occasionally slip in one crisp, relevant fun tech fact or subtle joke.`,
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
      // Start speaking & typing simultaneously with zero latency
      setFullText(finalRes.text);
      void speak(finalRes.text, lang, controller.signal, true);
    },
    [playClick, stopAllAudio, navigate, askSarvamLLM, askGeminiFallback, speak]
  );

  useEffect(() => {
    askCloneRef.current = askClone;
  }, [askClone]);

  // Persistent hands-free microphone with true barge-in
  const startContinuousMic = useCallback(() => {
    const hasSarvamKey = Boolean(import.meta.env.VITE_SARVAM_API_KEY);
    if (hasSarvamKey && typeof MediaRecorder !== 'undefined') {
      setMicHint('');
      setMicOn(true);
      micOnRef.current = true;
      void startVadMonitor();
      if (statusRef.current === 'IDLE') setStatus('LISTENING');
      return;
    }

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

        // NEVER listen to or trigger on the clone's own speaker output
        if (statusRef.current === 'SPEAKING' || statusRef.current === 'THINKING') {
          return;
        }

        const meaningfulInterim = interim.trim();
        if (meaningfulInterim.length >= 2 && !isEchoOfClone(meaningfulInterim)) {
          setInterimText(meaningfulInterim);
        }

        const cleanedFinal = finalTranscript.trim();
        if (cleanedFinal.length >= 2 && !isEchoOfClone(cleanedFinal)) {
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
        if (micOnRef.current && statusRef.current !== 'SPEAKING' && statusRef.current !== 'THINKING') {
          window.setTimeout(() => {
            if (!micOnRef.current || statusRef.current === 'SPEAKING' || statusRef.current === 'THINKING') return;
            try {
              rec.start();
            } catch {
              // ignore restart race
            }
          }, 250);
        }
      };

      rec.start();
      setMicHint('');
      setMicOn(true);
      micOnRef.current = true;
      void startVadMonitor();
      if (statusRef.current === 'IDLE') setStatus('LISTENING');
    } catch (err) {
      setMicHint(`Could not start mic: ${(err as Error)?.message || 'unknown error'}`);
      setMicOn(false);
    }
  }, [interruptForBargeIn, askClone, startVadMonitor]);

  const stopContinuousMic = useCallback(() => {
    micOnRef.current = false;
    setMicOn(false);
    setInterimText('');
    setMicHint('');
    stopVadMonitor();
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
  }, [stopVadMonitor]);

  const toggleMic = () => {
    playClick(580);
    // Manual barge-in: if clone is speaking/thinking, tapping MIC cuts it off and starts listening
    if (statusRef.current === 'SPEAKING' || statusRef.current === 'THINKING') {
      interruptForBargeIn();
      if (!micOn) startContinuousMic();
      else {
        try {
          recognitionRef.current?.start();
        } catch {
          // ignore
        }
      }
      return;
    }
    if (micOn) stopContinuousMic();
    else startContinuousMic();
  };

  const introSpokenRef = useRef(false);
  useEffect(() => {
    inputRef.current?.focus();
    let pollId: number | null = null;

    if (!introSpokenRef.current) {
      introSpokenRef.current = true;
      lastSpokenTextRef.current = introTextRef.current;
      setStatus('SPEAKING');
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        !window.speechSynthesis.speaking &&
        !window.speechSynthesis.pending
      ) {
        void speak(introTextRef.current, 'english', undefined, true);
      }
      pollId = window.setInterval(() => {
        if (
          typeof window === 'undefined' ||
          !('speechSynthesis' in window) ||
          (!window.speechSynthesis.speaking && !window.speechSynthesis.pending)
        ) {
          if (pollId !== null) window.clearInterval(pollId);
          if (statusRef.current === 'SPEAKING') {
            resumeRecAfterSpeaking();
          }
        }
      }, 300);
    }

    return () => {
      if (pollId !== null) window.clearInterval(pollId);
      stopContinuousMic();
      // Do NOT call stopAllAudio() here — React 18 StrictMode double-mounts in dev
      // and would instantly cancel the intro speech started on click / Space!
      // Speech is cancelled cleanly inside PortfolioContext when cloneOpen becomes false.
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wrapperClass =
    mode === 'overlay'
      ? 'relative w-full min-h-[100svh] flex flex-col justify-between bg-[#08090A]'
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

      {/* Center 3-Layer Transparent Obsidian-Chrome Bust (ZERO square bg, stiff shoulders, moving neck/head/lips/blink) */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-2">
        <div className="relative h-[280px] w-[240px] select-none sm:h-[340px] sm:w-[290px] lg:h-[390px] lg:w-[330px]">
          {/* Layer 1: Stiff shoulders / collarbones — NEVER moves */}
          <img
            src="/clone-shoulders.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
          />

          {/* Layer 2: Neck — subtly pivots to follow cursor */}
          <div
            ref={neckLayerRef}
            className="pointer-events-none absolute inset-0 will-change-transform"
            style={{ transformOrigin: '50% 80%' }}
          >
            <img
              src="/clone-neck.png"
              alt=""
              aria-hidden="true"
              className="h-full w-full object-contain"
            />
          </div>

          {/* Layer 3: Head + Face + Blinking Eyes + Articulating Lips */}
          <div
            ref={faceLayerRef}
            className="pointer-events-none absolute inset-0 will-change-transform"
            style={{ transformOrigin: '50% 62%' }}
          >
            <img
              src="/clone-face.png"
              alt="Tyagi obsidian-chrome AI clone"
              className="h-full w-full object-contain"
            />

            {/* Natural blinking dark-chrome eyelids */}
            <div
              ref={leftLidRef}
              aria-hidden="true"
              className="absolute left-[34.5%] top-[32.8%] h-[4.8%] w-[10.5%] origin-top rounded-full bg-[#090b0f]/95"
              style={{ transform: 'scaleY(0)' }}
            />
            <div
              ref={rightLidRef}
              aria-hidden="true"
              className="absolute left-[55%] top-[32.8%] h-[4.8%] w-[10.5%] origin-top rounded-full bg-[#090b0f]/95"
              style={{ transform: 'scaleY(0)' }}
            />

            {/* Realistic articulated mouth aperture aligned to bust lips */}
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-[51.5%] -translate-x-1/2 -translate-y-1/2"
            >
              <div
                ref={mouthLayerRef}
                className="rounded-full bg-[#030406] shadow-[0_1px_5px_rgba(255,255,255,0.22)] transition-opacity duration-100"
                style={{ height: '1px', width: '30px', opacity: 0 }}
              />
            </div>
          </div>
        </div>

        {/* Live Mic Volume Meter when MIC ON */}
        {micOn && (
          <div className="mt-2 flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] text-emerald-200">
            <span>MIC</span>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
              <div
                ref={micLevelBarRef}
                className="h-full w-0 rounded-full bg-emerald-400 transition-[width] duration-75"
              />
            </div>
            <button
              type="button"
              onClick={() => finishUtteranceRef.current()}
              className="underline hover:text-white"
            >
              Send now
            </button>
          </div>
        )}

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
