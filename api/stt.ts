interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const MAX_BASE64_LENGTH = 5_500_000; // ~4 MB WAV

function parseBody(body: unknown): Record<string, unknown> {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

function decodeBase64ToBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return buffer;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sarvamKey = process.env.SARVAM_API_KEY;
  if (!sarvamKey) {
    return res.status(503).json({ error: 'STT provider key not configured' });
  }

  const body = parseBody(req.body);
  const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
  if (!audioBase64 || audioBase64.length < 1000) {
    return res.status(400).json({ error: 'Audio payload too small' });
  }
  if (audioBase64.length > MAX_BASE64_LENGTH) {
    return res.status(413).json({ error: 'Audio payload too large' });
  }

  try {
    const buffer = decodeBase64ToBuffer(audioBase64);
    const wavBlob = new Blob([buffer], { type: 'audio/wav' });
    const form = new FormData();
    form.append('file', wavBlob, 'utterance.wav');
    form.append('model', 'saaras:v4');
    form.append('mode', 'codemix');
    form.append('language_code', 'unknown');

    const upstream = await fetch('https://api.sarvam.ai/speech-to-text', {
      method: 'POST',
      headers: {
        'api-subscription-key': sarvamKey,
      },
      signal: AbortSignal.timeout(15000),
      body: form,
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: 'Upstream STT request failed' });
    }

    const data = (await upstream.json()) as { transcript?: string };
    const transcript = typeof data?.transcript === 'string' ? data.transcript.trim() : '';
    return res.status(200).json({ transcript });
  } catch {
    return res.status(502).json({ error: 'STT service unavailable' });
  }
}
