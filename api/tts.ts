interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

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

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sarvamKey = process.env.SARVAM_API_KEY;
  if (!sarvamKey) {
    return res.status(503).json({ error: 'TTS provider key not configured' });
  }

  const body = parseBody(req.body);
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 750) : '';
  const lang = typeof body.lang === 'string' ? body.lang : 'english';

  if (!text) {
    return res.status(400).json({ error: 'Missing text' });
  }

  try {
    const upstream = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': sarvamKey,
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        text,
        language_code: lang === 'english' ? 'en-IN' : 'hi-IN',
        model: 'bulbul:v3',
        speaker: 'aditya',
        pace: 0.92,
        speech_sample_rate: 24000,
      }),
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: 'Upstream TTS request failed' });
    }

    const data = (await upstream.json()) as { audios?: string[] };
    const audio = data?.audios?.[0];
    if (typeof audio !== 'string' || !audio) {
      return res.status(502).json({ error: 'Empty TTS audio response' });
    }

    return res.status(200).json({ audio });
  } catch {
    return res.status(502).json({ error: 'TTS service unavailable' });
  }
}
