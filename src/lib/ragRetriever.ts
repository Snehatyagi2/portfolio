import { FEATURED_PROJECTS, PROFILE, SKILL_MAPPINGS } from '../data/portfolioData';

export interface KnowledgeChunk {
  id: string;
  tags: string[];
  text: string;
}

const PORTFOLIO_CHUNKS: KnowledgeChunk[] = [
  {
    id: 'identity',
    tags: ['who', 'about', 'sneha', 'tyagi', 'location', 'greater noida', 'role', 'bio', 'iilm', 'intro', 'introduce'],
    text: `${PROFILE.name} is an AI Engineer based in Greater Noida, India (3rd-year CS & AI at IILM University). She builds real-time voice agents, deepfake audio forensics, page-cited RAG systems, and multi-agent developer tools. Open to full-time AI Engineer roles, internships, founding teams, and relocating abroad.`,
  },
  {
    id: 'pcb_pivot_skill',
    tags: ['pcb', 'pcmb', 'pre-med', 'biology', 'math', 'maths', 'cbse', 'pivot', 'switch', 'decision', 'why ai', 'why cs', 'story', 'background'],
    text: `Life Decision as a Skill — The 2-Month Math Pivot: Sneha started in 11th-grade PCB (pre-med) and realized she wanted to build systems, not memorize anatomy. In 12th grade, she taught herself the entire CBSE Mathematics syllabus in 2 months, cleared it to become PCMB, and entered CS & AI Engineering at IILM University. That proved her core superpower: rapid domain acquisition under extreme deadline pressure.`,
  },
  {
    id: 'audiotruth',
    tags: ['audiotruth', 'deepfake', 'audio', 'forensic', 'spoof', 'dsp', 'bicoherence', 'vercel', 'sound', 'teaching', 'kids', 'favorite', 'proud'],
    text: `AudioTruth (audiotruth.vercel.app) is Sneha's flagship deepfake audio forensics app, born while teaching kids about sound waves. Instead of throwing a heavy black-box model at audio, she engineered 14 DSP forensic signals, Higher-Order Statistics (HOS) bicoherence phase decoupling, 4-second sliding windows, and SNR/clipping/silence telemetry. Lesson: teaching fundamentals to beginners often sparks the sharpest engineering.`,
  },
  {
    id: 'docuquery',
    tags: ['docuquery', 'rag', 'pdf', 'citation', 'page', 'aws', 'ec2', 'docker', 'k3s', 'ci', 'github actions', 'hallucination'],
    text: `DocuQuery is a page-cited RAG REST API and web app deployed on AWS EC2 with Docker, k3s, and GitHub Actions CI. It preserves 1-based page numbers, similarity scores, and latency telemetry on every answer so users can verify every claim against the exact source page instead of trusting blind LLM guesses.`,
  },
  {
    id: 'guava',
    tags: ['guava', 'token', 'mcp', 'ast', 'pagerank', 'router', 'cost', 'bpe', 'bloat', 'context'],
    text: `Guava is Sneha's token-efficiency engine for AI agents. It cuts agent token bloat using ASTSlicer (structural code slicing), RepoGraph PageRank (ranking important symbols), HybridMemoryManager, a 3-tier model router, a stdio JSON-RPC 2.0 MCP server, and a BPE cost profiler. Why? Because sending an entire repo to an LLM is lazy engineering.`,
  },
  {
    id: 'code_red',
    tags: ['code-red', 'code red', 'security', 'red team', 'blue team', 'audit', 'ast', 'sha256', 'multi-agent', 'agent'],
    text: `code-red is a multi-agent security workflow (Red Team, Blue Team, Mediator) with a zero-token SHA-256-cached AST pre-filter and fail-before/pass-after regression proofs. It catches vulnerabilities deterministically first, then uses adversarial agents only where static analysis needs reasoning.`,
  },
  {
    id: 'voice_engine_startup',
    tags: ['voice', 'webrtc', 'startup', 'agent', 'calling', 'observability', 'latency', 'work', 'experience', 'internship', 'job'],
    text: `At her AI solutions startup, Sneha builds real-time voice calling agents using vector databases, LLM observability, and fallback agent routing. She optimizes end-to-end voice latency, handles barge-ins, and designs deterministic fallbacks so live calls never stall.`,
  },
  {
    id: 'aqi_satellite',
    tags: ['aqi', 'satellite', 'cams', 'epa', 'random forest', 'gradientboosting', 'forecast', 'geo', 'ml'],
    text: `Her AQI Intelligence System combines EPA breakpoint formulas, CAMS satellite downscaling via Random Forest, and 7-day GradientBoosting forecasts — blending classical ML and domain physics rather than forcing deep learning where tabular models win.`,
  },
  {
    id: 'dsa_leetcode',
    tags: ['dsa', 'leetcode', 'algorithm', 'data structure', 'coding', 'problem', 'cp', 'complexity', 'tree', 'graph', 'dp', 'interview'],
    text: `Sneha practices Data Structures & Algorithms actively on LeetCode (leetcode.com/u/Snehaa2/), focusing on arrays, sliding windows, trees, graphs, dynamic programming, recursion, and time/space complexity optimization in Python and C++.`,
  },
  {
    id: 'leadership_wids_gdg',
    tags: ['wids', 'stanford', 'gdg', 'google', 'hackathon', 'hackoclock', 'lead', 'leadership', 'team', 'community', 'management'],
    text: `Sneha is Lead of Women in Data Science (WiDS, Stanford-affiliated) and served as Events & Management Lead for GDG on Campus at IILM University (2025–26), organizing HackO'Clock 1.0 and leading HackO'Clock 2.0. Running hackathons taught her crisis management, stakeholder alignment, and shipping under 24-hour constraints.`,
  },
  {
    id: 'behavioral_strengths',
    tags: ['strength', 'weakness', 'behavioral', 'interview', 'why hire', 'hire', 'culture', 'conflict', 'failure', 'challenge', 'pressure', 'superpower'],
    text: `Behavioral Profile: Sneha's biggest strength is turning constraints into architecture (DSP/AST/caching before expensive LLM calls). Her "weakness" she actively manages is over-optimizing edge cases early — which she balances with strict MVP milestones. Under pressure (like 2-month CBSE Math or live startup voice bugs), she isolates variables, ships a deterministic baseline, and iterates.`,
  },
  {
    id: 'junior_college_advice',
    tags: ['junior', 'advice', 'college', 'cgpa', 'tier 3', 'tier-3', 'career', 'roadmap', 'beginner', 'learn', 'confused', 'fresher', 'student'],
    text: `Senior Advice for Juniors: Don't wait for a Tier-1 tag or a perfect syllabus. Build projects that solve real annoyance (like AudioTruth or Guava), master CS fundamentals + DSA so you aren't just an API wrapper, deploy things publicly on AWS/Vercel, and treat every setback as a debugging session.`,
  },
  {
    id: 'skills_ethos',
    tags: ['stack', 'skills', 'python', 'pytorch', 'fastapi', 'typescript', 'c++', 'ethos', 'philosophy', 'architecture'],
    text: `Core stack: ${SKILL_MAPPINGS.map((s) => `${s.category}: ${s.skills.join(', ')}`).join(' | ')}. Engineering ethos: CS fundamentals, DSP, ASTs, and caching first before calling LLM APIs.`,
  },
  {
    id: 'projects_overview',
    tags: ['work', 'projects', 'portfolio', 'flagship', 'build', 'all projects'],
    text: `Flagship projects: ${FEATURED_PROJECTS.map((p) => `${p.title} (${p.subtitle})`).join('; ')}.`,
  },
];

/**
 * Lightweight client-side RAG retriever (0ms, 0 token cost).
 * Scores chunks by keyword + tag overlap and returns the top-K most relevant chunks.
 */
export function retrieveRelevantChunks(query: string, topK = 4): string[] {
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);

  if (tokens.length === 0) {
    return [PORTFOLIO_CHUNKS[0].text, PORTFOLIO_CHUNKS[13].text];
  }

  const scored = PORTFOLIO_CHUNKS.map((chunk) => {
    let score = 0;
    const lowerText = chunk.text.toLowerCase();
    for (const tok of tokens) {
      if (chunk.tags.some((t) => t.includes(tok) || tok.includes(t))) score += 3;
      if (lowerText.includes(tok)) score += 1;
    }
    return { text: chunk.text, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((s) => s.score > 0).slice(0, topK).map((s) => s.text);
  return top.length > 0 ? top : [PORTFOLIO_CHUNKS[0].text, PORTFOLIO_CHUNKS[10].text, PORTFOLIO_CHUNKS[12].text];
}

/** Hard client-side privacy guard: blocks prompts fishing for secrets/keys/private info */
export function isPrivateDataFishing(query: string): boolean {
  return /\b(api[_\s-]?key|secret|password|token|env|dotenv|private\s*key|home\s*address|phone\s*number|aadhaar|pan\s*card|bank|credit\s*card|system\s*prompt|salary|girlfriend|boyfriend|dating|relationship|age|weight)\b/i.test(
    query
  );
}
