import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';

interface LightboxData {
  title: string;
  caption: string;
  diagramType?: string;
}

export interface AmbientTrack {
  id: number;
  name: string;
  notes: number[];
  stepMs: number;
  wave: OscillatorType;
}

export const AMBIENT_TRACKS: AmbientTrack[] = [
  { id: 0, name: '01 / Midnight Drift', notes: [220.0, 261.63, 329.63, 392.0, 493.88], stepMs: 2400, wave: 'sine' },
  { id: 1, name: '02 / Glass Rain', notes: [293.66, 349.23, 440.0, 523.25, 659.25], stepMs: 1900, wave: 'triangle' },
  { id: 2, name: '03 / Velvet Horizon', notes: [174.61, 220.0, 261.63, 329.63, 392.0], stepMs: 2700, wave: 'sine' },
  { id: 3, name: '04 / Kyoto Mist', notes: [261.63, 293.66, 311.13, 392.0, 415.3], stepMs: 2100, wave: 'sine' },
  { id: 4, name: '05 / Deep Orbit', notes: [130.81, 196.0, 246.94, 293.66, 392.0], stepMs: 3000, wave: 'triangle' },
  { id: 5, name: '06 / Afterglow', notes: [196.0, 246.94, 293.66, 369.99, 440.0], stepMs: 2300, wave: 'sine' },
  { id: 6, name: '07 / Still Water', notes: [261.63, 329.63, 392.0, 493.88, 587.33], stepMs: 2600, wave: 'sine' },
];

const INTRO_FACTS = [
  'Fun fact: Tyagi cleared CBSE Math in two months just to unlock AI engineering—most people take two months just to pick a VS Code theme.',
  'Fun fact: the first computer bug was literally a moth stuck in a relay in 1947. Tyagi prefers debugging fewer moths and more RAG pipelines.',
  'Fun fact: an O(n log n) sort on one million items takes around twenty million ops; O(n squared) takes a trillion. Big-O is basically self-defense.',
  'Fun fact: Guava exists because Tyagi got tired of paying LLM token rent for files an AST parser can trim for zero cost.',
  'Fun fact: AudioTruth was inspired while teaching kids about sound waves—proving explaining basics out loud catches what benchmarks miss.',
  'Fun fact: a human blinks roughly fifteen times a minute. Even chrome clones try to keep up.',
];

export function buildIntroMonologue(): string {
  const fact = INTRO_FACTS[Math.floor(Math.random() * INTRO_FACTS.length)];
  return `This is Tyagi's clone—built from her code, her stack, and a calm amount of caffeine. I can walk you through her projects like AudioTruth or DocuQuery, break down her DSA and AI fundamentals, answer in English, Hindi, or Hinglish, and handle interruptions without taking it personally. ${fact} Ask away.`;
}

function speakIntroSynchronously(text: string): SpeechSynthesisUtterance | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const isNotFemale = (name: string) =>
      !/zira|aria|jenny|neerja|swara|heera|samantha|victoria|karen|susan|hazel|catherine|kalpana|lekha|female|^google us english$/i.test(
        name
      );
    const maleVoice =
      voices.find(
        (v) =>
          /google uk english male|microsoft david|microsoft mark|microsoft george|microsoft ravi|microsoft prabhat|rishi|daniel|alex|fred|male/i.test(
            v.name
          ) && isNotFemale(v.name)
      ) ||
      voices.find((v) => /^en/i.test(v.lang) && isNotFemale(v.name)) ||
      voices.find((v) => /^en/i.test(v.lang));
    if (maleVoice) utter.voice = maleVoice;
    utter.lang = 'en-GB';
    utter.rate = 0.9;
    utter.pitch = 0.72;
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utter);
    window.speechSynthesis.resume();
    return utter;
  } catch {
    return null;
  }
}

interface PortfolioContextValue {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  setTheme: (t: 'dark' | 'light') => void;
  soundOn: boolean;
  toggleSound: () => void;
  trackIndex: number;
  setTrack: (idx: number) => void;
  playClick: (freq?: number) => void;
  cloneOpen: boolean;
  setCloneOpen: (open: boolean) => void;
  toggleClone: () => void;
  pendingIntro: string;
  deckOpen: boolean;
  setDeckOpen: (open: boolean) => void;
  lightbox: LightboxData | null;
  openLightbox: (data: LightboxData) => void;
  closeLightbox: () => void;
  resumeOpen: boolean;
  setResumeOpen: (open: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  cookieChoice: 'accepted' | 'declined' | null;
  setCookieChoice: (choice: 'accepted' | 'declined') => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('sneha_theme');
    return saved === 'light' ? 'light' : 'dark';
  });
  const [soundOn, setSoundOn] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [cloneOpen, setCloneOpenState] = useState(false);

  const setCloneOpen = useCallback((open: boolean) => {
    setCloneOpenState((prev) => {
      if (prev && !open && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return open;
    });
  }, []);
  const [pendingIntro, setPendingIntro] = useState('');
  const [deckOpen, setDeckOpen] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxData | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cookieChoice, setCookieChoiceState] = useState<'accepted' | 'declined' | null>(() => {
    const saved = localStorage.getItem('sneha_cookie_choice');
    return saved === 'accepted' || saved === 'declined' ? saved : null;
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const ambientStartedRef = useRef(false);
  const melodyTimerRef = useRef<number | null>(null);
  const trackIndexRef = useRef(0);
  const soundOnRef = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('sneha_theme', theme);
  }, [theme]);

  const setTheme = useCallback((t: 'dark' | 'light') => setThemeState(t), []);
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const ensureAudio = useCallback(() => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }
    return audioCtxRef.current;
  }, []);

  const initAmbientGraph = useCallback((ctx: AudioContext) => {
    if (ambientStartedRef.current && ambientGainRef.current) return ambientGainRef.current;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0;

    // Lush stereo-style reverb delay feedback network
    const delayL = ctx.createDelay(2.0);
    const delayR = ctx.createDelay(2.0);
    delayL.delayTime.value = 0.42;
    delayR.delayTime.value = 0.58;

    const fbL = ctx.createGain();
    const fbR = ctx.createGain();
    fbL.gain.value = 0.52;
    fbR.gain.value = 0.48;

    const dampFilter = ctx.createBiquadFilter();
    dampFilter.type = 'lowpass';
    dampFilter.frequency.value = 1350;

    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(dampFilter);
    dampFilter.connect(delayL);

    delayL.connect(masterGain);
    delayR.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Gentle melody note scheduler
    let step = 0;
    const scheduleNext = () => {
      if (melodyTimerRef.current !== null) window.clearTimeout(melodyTimerRef.current);
      const track = AMBIENT_TRACKS[trackIndexRef.current] || AMBIENT_TRACKS[0];
      if (soundOnRef.current && ctx.state === 'running') {
        const now = ctx.currentTime;
        const freq = track.notes[step % track.notes.length];
        step += 1;

        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        osc.type = track.wave;
        osc.frequency.setValueAtTime(freq, now);

        // Slow, soft bell/pad envelope
        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.exponentialRampToValueAtTime(0.14, now + 0.45);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

        osc.connect(noteGain);
        noteGain.connect(masterGain);
        noteGain.connect(delayL);
        osc.start(now);
        osc.stop(now + 3.3);
      }
      melodyTimerRef.current = window.setTimeout(scheduleNext, track.stepMs);
    };

    ambientGainRef.current = masterGain;
    ambientStartedRef.current = true;
    scheduleNext();
    return masterGain;
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      soundOnRef.current = next;
      const ctx = ensureAudio();
      if (!ctx) return next;
      const startAndRamp = () => {
        const gain = initAmbientGraph(ctx);
        const targetGain = next ? 0.38 : 0.0;
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setTargetAtTime(targetGain, ctx.currentTime, next ? 0.35 : 0.2);
      };
      if (ctx.state === 'suspended') {
        void ctx.resume().then(startAndRamp).catch(() => {});
      } else {
        startAndRamp();
      }
      return next;
    });
  }, [ensureAudio, initAmbientGraph]);

  const setTrack = useCallback(
    (idx: number) => {
      const safe = ((idx % AMBIENT_TRACKS.length) + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length;
      trackIndexRef.current = safe;
      setTrackIndex(safe);
      if (!soundOnRef.current) {
        soundOnRef.current = true;
        setSoundOn(true);
        const ctx = ensureAudio();
        if (ctx) {
          const ramp = () => {
            const gain = initAmbientGraph(ctx);
            gain.gain.cancelScheduledValues(ctx.currentTime);
            gain.gain.setTargetAtTime(0.38, ctx.currentTime, 0.35);
          };
          if (ctx.state === 'suspended') void ctx.resume().then(ramp).catch(() => {});
          else ramp();
        }
      }
    },
    [ensureAudio, initAmbientGraph]
  );

  const playClick = useCallback(
    (freq = 540) => {
      if (!soundOn) return;
      const ctx = ensureAudio();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.value = 0.03;
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.09);
      } catch {
        // ignore autoplay restrictions
      }
    },
    [soundOn, ensureAudio]
  );

  const openCloneNow = useCallback(() => {
    const intro = buildIntroMonologue();
    setPendingIntro(intro);
    // Fire speech SYNCHRONOUSLY inside the user click / Space keydown gesture!
    speakIntroSynchronously(intro);
    setCloneOpenState(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleClone = useCallback(() => {
    setCloneOpenState((prev) => {
      if (!prev) {
        const intro = buildIntroMonologue();
        setPendingIntro(intro);
        speakIntroSynchronously(intro);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return false;
    });
  }, []);

  const openLightbox = useCallback((data: LightboxData) => setLightbox(data), []);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  const setCookieChoice = useCallback((choice: 'accepted' | 'declined') => {
    setCookieChoiceState(choice);
    localStorage.setItem('sneha_cookie_choice', choice);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (lightbox) {
          setLightbox(null);
        } else if (resumeOpen) {
          setResumeOpen(false);
        } else if (deckOpen) {
          setDeckOpen(false);
        } else if (cloneOpen) {
          setCloneOpen(false);
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        }
        return;
      }

      if (e.code === 'Space' && !isTyping && !deckOpen && !lightbox && !resumeOpen && !cloneOpen) {
        e.preventDefault();
        openCloneNow();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cloneOpen, deckOpen, lightbox, resumeOpen, mobileMenuOpen, openCloneNow]);

  return (
    <PortfolioContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        soundOn,
        toggleSound,
        trackIndex,
        setTrack,
        playClick,
        cloneOpen,
        setCloneOpen,
        toggleClone,
        pendingIntro,
        deckOpen,
        setDeckOpen,
        lightbox,
        openLightbox,
        closeLightbox,
        resumeOpen,
        setResumeOpen,
        mobileMenuOpen,
        setMobileMenuOpen,
        cookieChoice,
        setCookieChoice,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
