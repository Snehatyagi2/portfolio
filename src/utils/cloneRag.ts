import {
  PROFILE,
  FEATURED_PROJECTS,
  EARLIER_WORK,
  SKILL_MAPPINGS,
  MENTOR_GUIDES,
} from '../data/portfolioData';

export interface RagChunk {
  id: string;
  title: string;
  keywords: string[];
  content: string;
}

export interface ProjectWalkthroughTarget {
  slug: string;
  title: string;
  route: string;
}

const HINGLISH_MARKERS = [
  'kya', 'kaise', 'kaisa', 'kaisi', 'kaun', 'kyu', 'kyun', 'kahan', 'kab',
  'bata', 'batao', 'samjha', 'samjhao', 'dikha', 'dikhao', 'sunao',
  'mera', 'meri', 'mere', 'tumhara', 'tera', 'apna', 'apni',
  'hai', 'hain', 'nahi', 'nahin', 'nhi', 'karo', 'karta', 'karti',
  'bhai', 'yaar', 'bro', 'scene', 'mast', 'badiya', 'badhiya', 'matlab',
  'wala', 'wali', 'thoda', 'zyada', 'acha', 'accha', 'achha', 'haan', 'han',
  'mujhe', 'tum', 'aap', 'ye', 'yeh', 'woh', 'wo', 'iska', 'uska', 'iske',
];

export function detectLanguage(text: string): 'hindi' | 'hinglish' | 'english' {
  if (/[\u0900-\u097F]/.test(text)) return 'hindi';
  const tokens = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  let hits = 0;
  for (const t of tokens) {
    if (HINGLISH_MARKERS.includes(t)) hits += 1;
  }
  return hits >= 1 ? 'hinglish' : 'english';
}

const PROJECT_ALIASES: { slug: string; title: string; aliases: string[] }[] = [
  {
    slug: 'audiotruth',
    title: 'AudioTruth',
    aliases: ['audiotruth', 'audio truth', 'deepfake', 'real or cap', 'audio forensic'],
  },
  {
    slug: 'docuquery',
    title: 'DocuQuery',
    aliases: ['docuquery', 'docu query', 'rag api', 'page cited', 'pdf rag'],
  },
  {
    slug: 'guava',
    title: 'Guava',
    aliases: ['guava', 'token reduction', 'token engine', 'mcp server'],
  },
  {
    slug: 'code-red',
    title: 'code-red',
    aliases: ['code-red', 'code red', 'codered', 'security agent', 'red team'],
  },
];

export function detectProjectWalkthrough(query: string): ProjectWalkthroughTarget | null {
  const q = query.toLowerCase();
  const hasIntent =
    /walk\s*(me\s*)?through|show\s*(me)?|open|take me to|redirect|explain|demo|explore|dikhao|dikha|samjhao|samjha|le\s*chalo|khol/i.test(
      q
    );
  if (!hasIntent) return null;

  for (const p of PROJECT_ALIASES) {
    if (p.aliases.some((a) => q.includes(a))) {
      return {
        slug: p.slug,
        title: p.title,
        route: `/case-study/${p.slug}`,
      };
    }
  }
  return null;
}

function buildKnowledgeBase(): RagChunk[] {
  const chunks: RagChunk[] = [
    {
      id: 'bio-origin',
      title: 'Origin Story (PCB to PCMB to AI)',
      keywords: ['bio', 'story', 'about', 'who', 'sneha', 'tyagi', 'pcb', 'pcmb', 'cbse', 'math', 'medical', 'iilm', 'pivot', 'background', 'intro'],
      content: `${PROFILE.name} (nickname ${PROFILE.shortName}) is a 3rd-year CS Engineering (AI) student in ${PROFILE.location}. Started in 11th on pure PCB medical track, realized in 12th she wanted to build intelligent systems, taught herself CBSE Math in 2 months, cleared it to become PCMB, and entered CS & AI Engineering at IILM University. Email: ${PROFILE.email}. Open to AI Engineer fresher roles, internships, freelancing, founding teams, and relocating abroad (especially Europe/Italy fintech).`,
    },
    {
      id: 'philosophy',
      title: 'Engineering Philosophy & Personality',
      keywords: ['why', 'philosophy', 'bet', 'fresher', 'stand out', 'different', 'llm', 'api', 'cost', 'token', 'team', 'personality', 'vibe', 'work', 'convenience', 'next', 'plan', 'idea'],
      content: `Fundamentals-first AI engineer: never throws an LLM API at a problem deterministic code, AST parsing, DSP, caching, or statistical baselines can solve for free. Serious about end-to-end integration rigor, playful and cheerful with the team (hence names like Guava, code-red, Real or Cap.). Builds around friction/convenience—spotting repetitive manual pain and automating it cleanly.`,
    },
    {
      id: 'playbook-48h',
      title: '48-Hour Pipeline Stabilization Playbook',
      keywords: ['48', 'hour', 'messy', 'debug', 'stabilize', 'rag', 'production', 'cache', 'caching', 'hallucination', 'pipeline', 'sla', 'latency'],
      content: `Hours 1-8: define target SLAs, failure taxonomy, and baseline gap metrics. Next: trace vector DB recall, chunking, hallucination gates, tool schemas, and latency end-to-end. Then add semantic/prompt caching, deterministic pre-filters, and regression evals to lift reliability while cutting token cost.`,
    },
    {
      id: 'failure-lesson',
      title: 'Hardest Lesson: Corporate Conflict Resolution Platform',
      keywords: ['fail', 'failure', 'mistake', 'broke', 'conflict', 'hr', 'reddit', 'anonymous', 'privacy', 'legal', 'compliance', 'lesson'],
      content: `Built an anonymous corporate conflict-resolution forum with real-time toxicity/trigger detection nudging HR before disputes escalated. The NLP pipeline worked, but privacy law, k-anonymity, PII redaction, and legal auditability were the real blockers. Taught her safe AI requires privacy-preserving architecture and compliance boundaries before model code.`,
    },
    {
      id: 'vision-2yr',
      title: 'Two-Year Goal & Global Fintech',
      keywords: ['two', '2', 'year', 'future', 'goal', 'italy', 'italian', 'europe', 'finance', 'fintech', 'overseas', 'relocate', 'abroad'],
      content: `In 2 years, aims to build high-stakes, compliant AI systems (explainable risk models, audit-ready RAG, low-latency pipelines) inside a global fintech/financial engineering team, ideally in Europe (especially Italy).`,
    },
    {
      id: 'leadership',
      title: 'Leadership: WiDS (Stanford) & GDG IILM HackOClock',
      keywords: ['wids', 'stanford', 'gdg', 'google', 'iilm', 'hackoclock', 'hack', 'clock', 'hackathon', 'lead', 'event', 'management', 'club', 'community'],
      content: `Lead of Women in Data Science (WiDS), a Stanford-affiliated club. Also served as Events & Management Lead for GDG on Campus at IILM University, Greater Noida (2025-26), leading HackO'Clock 2.0 (flagship 24-hour offline campus hackathon with Unstop screening, Google tech stack tracks, and UN SDG innovation) after organizing HackO'Clock 1.0 as a team member.`,
    },
    {
      id: 'dsa',
      title: 'DSA & Problem-Solving Mastery (C++ LeetCode)',
      keywords: ['dsa', 'algorithm', 'data structure', 'leetcode', 'c++', 'cpp', 'complexity', 'big o', 'dp', 'dynamic programming', 'graph', 'tree', 'bfs', 'dfs', 'binary search', 'sliding window', 'two pointer', 'greedy', 'heap', 'hash', 'stack', 'queue', 'array', 'interview'],
      content: `Maintains a consistent C++ DSA archive on GitHub (Leetcode_c-, synced via LeetHub). Strong fundamentals across Arrays, Hashing, Two Pointers, Sliding Window, Binary Search, Linked Lists, Stacks/Queues, Trees & BSTs, Heaps/Priority Queues, Graphs (BFS, DFS, Dijkstra, Topological Sort, Union-Find), Dynamic Programming (memoization & tabulation), Greedy, and Backtracking—always reasoning in Big-O time and space complexity first before jumping to code.`,
    },
    {
      id: 'voice-engine',
      title: 'Startup Voice Calling Agent (voice_engine)',
      keywords: ['voice', 'calling', 'startup', 'webrtc', 'vector', 'database', 'observability', 'tracing', 'fallback', 'agent', 'stt', 'tts'],
      content: `Real-time voice calling agent server & frontend (github.com/Snehatyagi2/voice_engine) built at an AI solutions startup. Uses Vector Databases for grounded retrieval, LLM Observability & tracing for call diagnostics, and a resilient fallback agent when the primary LLM path fails or stalls.`,
    },
    {
      id: 'uncertacat',
      title: 'UncertaCat (Collaborative Medical AI)',
      keywords: ['uncertacat', 'cataract', 'eye', 'medical', 'uncertainty', 'uda', 'domain', 'adaptation', 'hospital', 'hugging', 'face', 'collab', 'merged'],
      content: `Collaborative project (forked/merged from UmarIqbal000/UncertaCat-Modules) for retinal cataract screening, severity grading, epistemic uncertainty quantification, and two-stage Unsupervised Hospital Domain Adaptation (UDA). Includes 5-dataset ingestion, notebooks v1-v6, 22-page PDF report, and a Hugging Face Spaces demo.`,
    },
    {
      id: 'aqi',
      title: 'AQI Intelligence System (Satellite Data Downscaling)',
      keywords: ['aqi', 'satellite', 'air', 'quality', 'downscaling', 'epa', 'random forest', 'gradient', 'boosting', 'cams', 'open-meteo', 'geo'],
      content: `AQI Intelligence System v2.0 (github.com/Snehatyagi2/Downscaling_of_satellitedata_for_aqi): combines exact US EPA breakpoint formulas, CAMS/Open-Meteo satellite downscaling via Random Forest using land-use features, and 7-day GradientBoosting autoregressive forecasting.`,
    },
  ];

  for (const p of FEATURED_PROJECTS) {
    chunks.push({
      id: `project-${p.slug}`,
      title: `${p.title} — ${p.tag}`,
      keywords: [p.slug, p.title.toLowerCase(), ...p.tools.map((t) => t.toLowerCase()), ...p.disciplines.map((d) => d.toLowerCase())],
      content: `${p.title}: ${p.subtitle}. Summary: ${p.summary} Stack: ${p.tools.join(', ')}. Highlights: ${p.highlights.map((h) => `${h.label}=${h.value}`).join(', ')}. ${p.externalUrl ? `Live URL: ${p.externalUrl}.` : ''} ${p.repoUrl ? `Repo: ${p.repoUrl}.` : ''} Key technical sections: ${p.sections.map((s) => `${s.heading} (${s.body.slice(0, 180)})`).join(' | ')}`,
    });
  }

  for (const group of SKILL_MAPPINGS) {
    chunks.push({
      id: `skill-${group.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: `Skills: ${group.category}`,
      keywords: group.skills.map((s) => s.toLowerCase()),
      content: `${group.category}: ${group.skills.join(', ')}. Proven in projects: ${group.projects.map((p) => p.label).join(', ')}.`,
    });
  }

  chunks.push({
    id: 'earlier-work',
    title: 'Earlier Work & Other Repos',
    keywords: ['other', 'repos', 'github', 'earlier', 'archive', 'financial', 'logistics', 'dashboard', 'artduniya', 'baldness'],
    content: EARLIER_WORK.map((w) => `${w.company} (${w.year}): ${w.description}`).join(' | '),
  });

  chunks.push({
    id: 'mentorship',
    title: 'Mentorship & College Guidance',
    keywords: ['mentor', 'junior', 'college', 'friends', 'advice', 'guidance', 'roadmap', 'tips'],
    content: MENTOR_GUIDES.map((m) => `${m.title}: ${m.summary} Tips: ${m.tips.join('; ')}`).join(' | '),
  });

  return chunks;
}

const KNOWLEDGE_BASE = buildKnowledgeBase();

export function retrieveRagContext(query: string, topK = 4): RagChunk[] {
  const q = query.toLowerCase();
  const qTokens = q.split(/[^a-z0-9+#-]+/).filter((t) => t.length >= 2);

  const scored = KNOWLEDGE_BASE.map((chunk) => {
    let score = 0;
    const textLower = `${chunk.title} ${chunk.content}`.toLowerCase();

    for (const kw of chunk.keywords) {
      if (q.includes(kw)) score += 6;
    }
    for (const t of qTokens) {
      if (chunk.keywords.some((kw) => kw.includes(t))) score += 3;
      if (chunk.title.toLowerCase().includes(t)) score += 2.5;
      if (textLower.includes(t)) score += 1;
    }
    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((s) => s.score > 0).slice(0, topK).map((s) => s.chunk);
  return top.length > 0 ? top : KNOWLEDGE_BASE.slice(0, 3);
}
