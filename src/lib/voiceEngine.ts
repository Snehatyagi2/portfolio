// Neural human-sounding voice engine powered by Gemini 3.8 Flash TTS
// Decodes complete audio/wav responses directly into Web Audio API with a real-time AnalyserNode
// so the WebGL face shader reacts to the actual speech waveform energy.

const TTS_MODEL = 'gemini-3.8-flash-tts';
const TTS_VOICE = 'Gacrux'; // Deeper, mature, warm natural human voice
const TTS_STYLE =
  'warm, deeper, calm, natural human conversational tone with subtle breathing and realistic pacing; speak naturally in English, Hindi, or Hinglish matching the text';

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

class NeuralVoiceEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private timeData: Uint8Array<ArrayBuffer> | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private abortController: AbortController | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private speaking = false;
  private fallbackActive = false;
  private fallbackEnergy = 0;
  private fallbackTimer: number | null = null;
  private onEndCallback: (() => void) | null = null;

  public ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.72;
      this.analyser.connect(this.ctx.destination);
      this.timeData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }

  /** Returns smoothed live voice amplitude (0..1) directly from the playing AudioBuffer */
  public getEnergy(): { rms: number; mid: number } {
    if (!this.speaking) return { rms: 0, mid: 0 };

    if (this.fallbackActive) {
      return { rms: this.fallbackEnergy, mid: this.fallbackEnergy * 0.9 };
    }

    if (!this.analyser || !this.timeData || !this.freqData) {
      return { rms: 0, mid: 0 };
    }

    this.analyser.getByteTimeDomainData(this.timeData);
    this.analyser.getByteFrequencyData(this.freqData);

    let sumSq = 0;
    for (let i = 0; i < this.timeData.length; i++) {
      const v = (this.timeData[i] - 128) / 128;
      sumSq += v * v;
    }
    const rmsRaw = Math.sqrt(sumSq / this.timeData.length);
    const rms = Math.min(1, rmsRaw * 4.2);

    // Speech formant band (~300Hz–3kHz -> low-mid bins)
    let midSum = 0;
    const start = 2;
    const end = Math.min(28, this.freqData.length);
    for (let i = start; i < end; i++) {
      midSum += this.freqData[i] / 255;
    }
    const mid = Math.min(1, (midSum / Math.max(1, end - start)) * 1.9);

    return { rms, mid };
  }

  public stop(): void {
    this.onEndCallback = null;

    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }

    if (this.currentSource) {
      try {
        this.currentSource.onended = null;
        this.currentSource.stop();
        this.currentSource.disconnect();
      } catch {
        // already stopped
      }
      this.currentSource = null;
    }

    if (this.fallbackTimer !== null) {
      window.clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    this.fallbackActive = false;
    this.fallbackEnergy = 0;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }

    this.speaking = false;
  }

  private async fetchSarvamAudio(text: string, signal: AbortSignal): Promise<AudioBuffer | null> {
    const cacheKey = text.trim();
    const cached = this.bufferCache.get(cacheKey);
    if (cached) return cached;

    const apiKey = import.meta.env.VITE_SARVAM_API_KEY as string | undefined;
    if (!apiKey) return null;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const timeoutController = new AbortController();
    const onParentAbort = () => timeoutController.abort();
    if (signal.aborted) return null;
    signal.addEventListener('abort', onParentAbort, { once: true });
    const timeoutId = window.setTimeout(() => timeoutController.abort(), 5500);
    try {
      // Detect Devanagari script for Hindi vs English/Hinglish
      const hasDevanagari = /[\u0900-\u097F]/.test(cacheKey);
      const res = await fetch('https://api.sarvam.ai/text-to-speech', {
        method: 'POST',
        headers: {
          'api-subscription-key': apiKey,
          'Content-Type': 'application/json',
        },
        signal: timeoutController.signal,
        body: JSON.stringify({
          inputs: [cacheKey.slice(0, 500)],
          target_language_code: hasDevanagari ? 'hi-IN' : 'en-IN',
          speaker: 'anushka',
          model: 'bulbul:v2',
          pace: 1.05,
          enable_preprocessing: true,
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const base64Audio: string | undefined = data?.audios?.[0];
      if (!base64Audio) return null;

      const arrayBuffer = base64ToArrayBuffer(base64Audio);
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      if (this.bufferCache.size > 40) {
        const oldest = this.bufferCache.keys().next().value;
        if (oldest) this.bufferCache.delete(oldest);
      }
      this.bufferCache.set(cacheKey, audioBuffer);
      return audioBuffer;
    } catch {
      return null;
    } finally {
      window.clearTimeout(timeoutId);
      parentSignalCleanup: signal.removeEventListener('abort', onParentAbort);
    }
  }

  private async fetchGeminiAudio(text: string, signal: AbortSignal): Promise<AudioBuffer | null> {
    const cacheKey = text.trim();
    const cached = this.bufferCache.get(cacheKey);
    if (cached) return cached;

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
    if (!apiKey) return null;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const timeoutController = new AbortController();
    const onParentAbort = () => timeoutController.abort();
    if (signal.aborted) return null;
    signal.addEventListener('abort', onParentAbort, { once: true });
    const timeoutId = window.setTimeout(() => timeoutController.abort(), 5500);
    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        signal: timeoutController.signal,
        body: JSON.stringify({
          model: TTS_MODEL,
          input: [
            {
              type: 'user_input',
              content: [
                {
                  type: 'text',
                  text: cacheKey,
                  annotations: [
                    {
                      type: 'speech_metadata',
                      style: TTS_STYLE,
                    },
                  ],
                },
              ],
            },
          ],
          response_format: {
            type: 'audio',
            mime_type: 'audio/wav',
          },
          generation_config: {
            speech_config: [{ voice: TTS_VOICE }],
          },
        }),
      });

      if (!res.ok) return null;
      const data = await res.json();

      // Extract last base64 audio block from steps[].content[] (or output_audio convenience)
      let base64Audio: string | undefined = data?.output_audio?.data;
      if (!base64Audio && Array.isArray(data?.steps)) {
        for (let i = data.steps.length - 1; i >= 0; i--) {
          const step = data.steps[i];
          if (step?.type === 'model_output' && Array.isArray(step.content)) {
            for (let j = step.content.length - 1; j >= 0; j--) {
              const c = step.content[j];
              if (c?.type === 'audio' && typeof c.data === 'string' && c.data.length > 0) {
                base64Audio = c.data;
                break;
              }
            }
          }
          if (base64Audio) break;
        }
      }

      if (!base64Audio) return null;

      const arrayBuffer = base64ToArrayBuffer(base64Audio);
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);

      // Cache short cues and reuse recent responses
      if (this.bufferCache.size > 24) {
        const oldestKey = this.bufferCache.keys().next().value;
        if (oldestKey) this.bufferCache.delete(oldestKey);
      }
      this.bufferCache.set(cacheKey, audioBuffer);
      return audioBuffer;
    } finally {
      window.clearTimeout(timeoutId);
      signal.removeEventListener('abort', onParentAbort);
    }
  }

  private playBuffer(buffer: AudioBuffer, onStart?: () => void, onEnd?: () => void): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.analyser) {
      onEnd?.();
      return;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.analyser);
    this.currentSource = source;
    this.speaking = true;
    this.fallbackActive = false;
    this.onEndCallback = onEnd || null;

    source.onended = () => {
      if (this.currentSource === source) {
        this.currentSource = null;
        this.speaking = false;
        const cb = this.onEndCallback;
        this.onEndCallback = null;
        cb?.();
      }
    };

    onStart?.();
    source.start(0);
  }

  private speakFallback(text: string, onStart?: () => void, onEnd?: () => void): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find(
          (v) =>
            /natural|neural|online|aria|neerja|jenny|samantha|victoria|google uk english female|google us english/i.test(
              v.name
            ) && /^en/i.test(v.lang)
        ) || voices.find((v) => /^en/i.test(v.lang));
      if (preferred) utter.voice = preferred;
      utter.rate = 0.98;
      utter.pitch = 0.88; // Deeper, warmer human register

      this.speaking = true;
      this.fallbackActive = true;
      this.onEndCallback = onEnd || null;

      let phase = 0;
      this.fallbackTimer = window.setInterval(() => {
        phase += 0.36;
        this.fallbackEnergy = Math.min(
          1,
          0.32 + Math.abs(Math.sin(phase * 1.8)) * 0.45 + Math.random() * 0.18
        );
      }, 60);

      utter.onstart = () => onStart?.();
      utter.onboundary = () => {
        this.fallbackEnergy = 0.8 + Math.random() * 0.2;
      };
      const finish = () => {
        if (this.fallbackTimer !== null) {
          window.clearInterval(this.fallbackTimer);
          this.fallbackTimer = null;
        }
        this.fallbackActive = false;
        this.fallbackEnergy = 0;
        this.speaking = false;
        const cb = this.onEndCallback;
        this.onEndCallback = null;
        cb?.();
      };
      utter.onend = finish;
      utter.onerror = finish;

      onStart?.();
      // Chrome silently drops utterances queued in the exact same tick as cancel()
      window.setTimeout(() => {
        if (this.speaking && this.fallbackActive) {
          try {
            window.speechSynthesis.speak(utter);
          } catch {
            finish();
          }
        }
      }, 50);
    } catch {
      this.speaking = false;
      this.fallbackActive = false;
      onEnd?.();
    }
  }

  public async speak(
    text: string,
    opts?: { onStart?: () => void; onEnd?: () => void; voiceEnabled?: boolean }
  ): Promise<'neural' | 'fallback' | 'silent'> {
    this.stop();

    const voiceEnabled = opts?.voiceEnabled !== false;
    if (!voiceEnabled) {
      // Silent reading mode — simulate gentle cadence for lip animation then end
      this.speaking = true;
      this.fallbackActive = true;
      let phase = 0;
      this.fallbackTimer = window.setInterval(() => {
        phase += 0.35;
        this.fallbackEnergy = 0.25 + Math.abs(Math.sin(phase)) * 0.4;
      }, 70);
      opts?.onStart?.();
      const dur = Math.min(4000, Math.max(1000, text.length * 24));
      window.setTimeout(() => {
        if (this.fallbackTimer !== null) {
          window.clearInterval(this.fallbackTimer);
          this.fallbackTimer = null;
        }
        this.speaking = false;
        this.fallbackActive = false;
        this.fallbackEnergy = 0;
        opts?.onEnd?.();
      }, dur);
      return 'silent';
    }

    const controller = new AbortController();
    this.abortController = controller;

    try {
      const buffer =
        (await this.fetchSarvamAudio(text, controller.signal)) ||
        (await this.fetchGeminiAudio(text, controller.signal));
      if (controller.signal.aborted) return 'silent';
      if (buffer) {
        this.playBuffer(buffer, opts?.onStart, opts?.onEnd);
        return 'neural';
      }
    } catch {
      if (controller.signal.aborted) return 'silent';
    }

    this.speakFallback(text, opts?.onStart, opts?.onEnd);
    return 'fallback';
  }
}

export const voiceEngine = new NeuralVoiceEngine();
