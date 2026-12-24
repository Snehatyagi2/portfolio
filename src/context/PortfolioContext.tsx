import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';

interface LightboxData {
  title: string;
  caption: string;
  diagramType?: string;
}

interface PortfolioContextValue {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  setTheme: (t: 'dark' | 'light') => void;
  soundOn: boolean;
  toggleSound: () => void;
  playClick: (freq?: number) => void;
  cloneOpen: boolean;
  setCloneOpen: (open: boolean) => void;
  toggleClone: () => void;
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
  const [cloneOpen, setCloneOpen] = useState(false);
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

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      const ctx = ensureAudio();
      if (!ctx) return next;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      if (next) {
        if (!ambientGainRef.current) {
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc1.type = 'sine';
          osc2.type = 'triangle';
          osc1.frequency.value = 110;
          osc2.frequency.value = 164.81;
          filter.type = 'lowpass';
          filter.frequency.value = 280;
          gain.gain.value = 0.0;
          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc1.start();
          osc2.start();
          ambientGainRef.current = gain;
        }
        ambientGainRef.current.gain.setTargetAtTime(0.025, ctx.currentTime, 0.3);
      } else if (ambientGainRef.current) {
        ambientGainRef.current.gain.setTargetAtTime(0.0, ctx.currentTime, 0.25);
      }
      return next;
    });
  }, [ensureAudio]);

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

  const toggleClone = useCallback(() => {
    setCloneOpen((prev) => !prev);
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

      if (e.code === 'Space' && !isTyping && !deckOpen && !lightbox && !resumeOpen) {
        e.preventDefault();
        setCloneOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cloneOpen, deckOpen, lightbox, resumeOpen, mobileMenuOpen]);

  return (
    <PortfolioContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        soundOn,
        toggleSound,
        playClick,
        cloneOpen,
        setCloneOpen,
        toggleClone,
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
