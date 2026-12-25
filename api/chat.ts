interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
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

function sanitizeHistory(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  const out: ChatMessage[] = [];
  for (const item of raw.slice(-4)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if ((rec.role === 'user' || rec.role === 'assistant') && typeof rec.content === 'string') {
      const content = rec.content.trim().slice(0, 1000);
      if (content) out.push({ role: rec.role, content });
    }
  }
  return out;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = parseBody(req.body);
  const query = typeof body.query === 'string' ? body.query.trim().slice(0, 1200) : '';
  const systemPrompt =
    typeof body.systemPrompt === 'string' ? body.systemPrompt.trim().slice(0, 8000) : '';
  const history = sanitizeHistory(body.history);

  if (!query) {
    return res.status(400).json({ error: 'Missing query' });
  }

  const sarvamKey = process.env.SARVAM_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!sarvamKey && !geminiKey) {
    return res.status(503).json({ error: 'AI provider keys not configured' });
  }

  if (sarvamKey) {
    try {
      const messages = [
        ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
        ...history,
        { role: 'user', content: query },
      ];

      const upstream = await fetch('https://api.sarvam.ai/v2/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-subscription-key': sarvamKey,
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          model: 'sarvam-105b-conversations',
          temperature: 0.35,
          max_tokens: 220,
          messages,
        }),
      });

      if (upstream.ok) {
        const data = (await upstream.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content === 'string' && content.trim()) {
          const clean = content
            .replace(/<think>[\s\S]*?<\/think>/g, '')
            .replace(/[*#`]/g, '')
            .trim();
          if (clean) {
            return res.status(200).json({ text: clean, modelUsed: 'SARVAM + RAG' });
          }
        }
      }
    } catch {
      // Fall through to Gemini fallback
    }
  }

  if (geminiKey) {
    try {
      const promptText = systemPrompt
        ? `${systemPrompt}\n\nUser asks: ${query}`
        : query;

      const upstream = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': geminiKey,
          },
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
          }),
        }
      );

      if (upstream.ok) {
        const data = (await upstream.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === 'string' && text.trim()) {
          return res.status(200).json({
            text: text.replace(/[*#`]/g, '').trim(),
            modelUsed: 'GEMINI + RAG',
          });
        }
      }
    } catch {
      // Fall through to 502
    }
  }

  return res.status(502).json({ error: 'Upstream AI providers unavailable' });
}
