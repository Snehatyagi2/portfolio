export interface CaseStudySection {
  num: string;
  id: string;
  heading: string;
  body: string;
  bullets?: string[];
  metric?: { label: string; value: string; note: string };
  diagramType?: 'agents' | 'rag' | 'inference' | 'evals' | 'multimodal' | 'policy';
  caption?: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  subtitle: string;
  role: string;
  year: string;
  featured: boolean;
  layout: 'full' | 'half';
  accentGradient: string;
  tag: string;
  duration: string;
  status: string;
  scope: string;
  company: string;
  disciplines: string[];
  tools: string[];
  credits: string;
  summary: string;
  highlights: { label: string; value: string }[];
  visualType: 'nexus' | 'vector' | 'policy' | 'edge';
  sections: CaseStudySection[];
  externalUrl?: string;
  repoUrl?: string;
}

export interface EarlierWorkItem {
  company: string;
  description: string;
  year: string;
  slug?: string;
  url?: string;
}

export interface LabItem {
  id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  status: 'LIVE' | 'PROTOTYPE' | 'RESEARCH' | 'ARCHIVE';
  featured?: boolean;
  href?: string;
  palette: [string, string, string];
  tech: string[];
  notes: string;
}

export interface EssayItem {
  id: string;
  date: string;
  title: string;
  excerpt: string;
  readTime: string;
  featured?: boolean;
  content: string[];
}

export interface CloneCommand {
  command: string;
  label: string;
  response: string;
  followUp?: string;
}

export const PROFILE = {
  eyebrow: 'OFFICE OF',
  name: 'Sneha Tyagi',
  shortName: 'Tyagi',
  role: 'AI Engineer',
  titleLine: 'AI Engineer · Agents, RAG, Audio Forensics & Voice AI',
  location: 'Greater Noida, India · Open to Relocate',
  timezone: 'Asia/Kolkata',
  email: 'snehaatyagi2@gmail.com',
  sidebarBio:
    'From pre-med biology to AI engineering. 3rd-year CS (AI) student shipping audio forensics, page-cited RAG, MCP token engines, and voice agents. Lead, WiDS (Stanford-affiliated).',
  heroStatement:
    'From studying human biology to engineering intelligence. I ship voice agents, forensic audio ML, page-cited RAG, and multi-agent tools that survive the real world.',
  availability:
    'Open to AI Engineer fresher roles, internships, freelancing, founding teams, and advisory — especially relocating abroad.',
  socials: [
    { label: 'GitHub', url: 'https://github.com/Snehatyagi2' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/sneha-tyagi-750b31276/' },
    { label: 'LeetCode (DSA)', url: 'https://leetcode.com/u/Snehaa2/' },
    { label: 'X / Twitter', url: 'https://x.com/snehaatyagi2?s=11' },
    { label: 'AudioTruth Live', url: 'https://audiotruth.vercel.app' },
  ],
};

export const WORKED_WITH = [
  'Git & GitHub',
  'WiDS Stanford-Affiliated',
  'GDG IILM University',
  'AWS EC2 · k3s',
  'PyTorch',
  'FastAPI',
  'Docker',
  'MCP Servers',
  'Token Optimization',
  'WebRTC',
  'RAG Systems',
  'Multi-Agent AI',
  'Audio Forensics',
  'Hugging Face',
  'Python',
  'TypeScript',
  'scikit-learn',
  'C++',
];

export interface SkillMapping {
  category: string;
  skills: string[];
  projects: { label: string; to?: string; url?: string }[];
}

export const SKILL_MAPPINGS: SkillMapping[] = [
  {
    category: 'Version Control, CI/CD & Collaboration',
    skills: ['Git', 'GitHub', 'GitHub Actions CI', 'Branch Workflows', 'Code Review'],
    projects: [
      { label: 'DocuQuery', to: '/case-study/docuquery' },
      { label: 'code-red', to: '/case-study/code-red' },
      { label: 'Guava', to: '/case-study/guava' },
      { label: 'UncertaCat', url: 'https://github.com/Snehatyagi2/UncertaCat-Modules' },
    ],
  },
  {
    category: 'LLMs, RAG, Vector DBs & Cost Engineering',
    skills: [
      'RAG Pipelines',
      'Vector Databases (Qdrant / pgvector / Chroma)',
      'LLM Orchestration',
      'Token Cost Profiling',
      'Semantic / Prompt Caching',
      'BPE Counting (tiktoken)',
      'Page-Cited Retrieval',
      'Hallucination Mitigation',
      'LLM Observability & Tracing',
    ],
    projects: [
      { label: 'DocuQuery', to: '/case-study/docuquery' },
      { label: 'Guava', to: '/case-study/guava' },
      { label: 'voice_engine', url: 'https://github.com/Snehatyagi2/voice_engine' },
    ],
  },
  {
    category: 'Multi-Agent Systems & MCP',
    skills: ['Multi-Agent Orchestration', 'MCP (JSON-RPC 2.0)', 'AST Slicing', 'RepoGraph PageRank', '3-Tier Model Routing', 'Verification Loops'],
    projects: [
      { label: 'code-red', to: '/case-study/code-red' },
      { label: 'Guava', to: '/case-study/guava' },
    ],
  },
  {
    category: 'Voice AI, Audio Forensics & DSP',
    skills: ['Real-Time Voice Agents', 'WebRTC', 'STT/TTS Pipelines', 'HOS Bicoherence', 'LFCC Vocoder Ripple', 'Spectral DSP', 'SNR / Noise Gating'],
    projects: [
      { label: 'AudioTruth', to: '/case-study/audiotruth' },
      { label: 'voice_engine', url: 'https://github.com/Snehatyagi2/voice_engine' },
    ],
  },
  {
    category: 'Computer Vision, Geospatial & Applied ML',
    skills: ['PyTorch', 'scikit-learn', 'Uncertainty Quantification', 'Domain Adaptation (UDA)', 'Satellite Downscaling', 'Random Forest', 'GradientBoosting'],
    projects: [
      { label: 'UncertaCat', url: 'https://github.com/Snehatyagi2/UncertaCat-Modules' },
      { label: 'AQI Intelligence', url: 'https://github.com/Snehatyagi2/Downscaling_of_satellitedata_for_aqi' },
      { label: 'Financial Risk', url: 'https://github.com/Snehatyagi2/customer-financial-risk-analysis1' },
    ],
  },
  {
    category: 'Backend, Cloud, Databases & Languages',
    skills: ['Python', 'FastAPI', 'TypeScript', 'C++', 'SQL / PostgreSQL / MySQL', 'Redis / Async Queues', 'Docker', 'AWS EC2', 'Kubernetes (k3s)', 'Vercel', 'REST APIs'],
    projects: [
      { label: 'DocuQuery', to: '/case-study/docuquery' },
      { label: 'AudioTruth', url: 'https://audiotruth.vercel.app' },
      { label: 'LeetCode C++', url: 'https://github.com/Snehatyagi2/Leetcode_c-' },
    ],
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    slug: 'audiotruth',
    title: 'AudioTruth',
    subtitle: 'Real or Cap. — Real-time audio deepfake forensics & explainable signal telemetry',
    role: 'Creator & AI Engineer',
    year: '2026',
    featured: true,
    layout: 'full',
    accentGradient: 'from-amber-200/20 via-orange-200/10 to-transparent',
    tag: 'LIVE · AUDIO FORENSICS',
    duration: 'Shipped 2026',
    status: 'Live on Vercel',
    scope: 'Audio ML, FastAPI Streaming, Explainability UI',
    company: 'Independent Build',
    disciplines: ['Audio Forensics', 'Signal Processing', 'Explainable AI', 'Full-Stack Deployment'],
    tools: ['Python', 'FastAPI', 'Vercel', 'HTTP 206 Streaming', 'Spectral DSP', 'SHA-256'],
    credits: 'AudioTruth-Forensic-Ensemble-v1',
    summary:
      'Drop any voice note or listen live via mic/speaker to spot AI clones in seconds. Returns a verdict banner, overlapping 4-second sliding-window probabilities, forensic explanations, 14 signal telemetry cards, and a SHA-256 provenance hash.',
    highlights: [
      { label: 'Telemetry Signals', value: '14 Metrics' },
      { label: 'Window Stride', value: '4s / 3s' },
      { label: 'Benchmarks', value: '4 Live' },
    ],
    visualType: 'nexus',
    externalUrl: 'https://audiotruth.vercel.app',
    sections: [
      {
        num: '01',
        id: 'context',
        heading: 'From teaching sound waves to spotting AI uniformity',
        body: 'AudioTruth didn’t start as a weekend hackathon hack—it began while I was teaching students about sound as a wave. Comparing organic human speech against synthetic clones revealed a telltale uniformity in AI-generated waveforms. That curiosity led me into deepfake forensics research papers, including higher-order spectral bicoherence analysis (AlBadawy et al., IEEE).',
      },
      {
        num: '02',
        id: 'pipeline',
        heading: 'Multi-signal ensemble, noise gating & 4-second sliding windows',
        body: 'The toughest real-world hurdle was separating background room noise from authentic speech without masking synthetic artifacts. AudioTruth pairs SNR/clipping/silence-ratio telemetry with AudioTruth-Forensic-Ensemble-v1 over HTTP 206 streaming. Overlapping 4-second windows (3s stride) isolate spliced or edited synthetic segments.',
        diagramType: 'inference',
        caption: 'Enlarge: AudioTruth forensic DSP + ensemble pipeline with 14 signal metrics',
        bullets: [
          'Detects spectral vocoder cutoff, glottal jitter, cycle shimmer, and harmonics-to-noise',
          'Higher-Order Spectrum (HOS) bicoherence phase decoupling (AlBadawy et al., IEEE) & LFCC vocoder ripple checks',
          'Includes 4 benchmark samples: VoxCeleb, AI Clone call, HiFi-GAN vocoder, and LibriSpeech',
        ],
      },
      {
        num: '03',
        id: 'provenance',
        heading: 'Explainability & SHA-256 provenance',
        body: 'Every scan emits plain-English forensic bullets, collapsible 14-card telemetry, and a SHA-256 provenance hash so analysts can verify exact audio integrity.',
        metric: { label: 'Live Demo', value: '200 OK', note: 'audiotruth.vercel.app' },
      },
    ],
  },
  {
    slug: 'docuquery',
    title: 'DocuQuery',
    subtitle: 'Production page-cited RAG REST API & web app deployed on AWS EC2, Docker & k3s',
    role: 'Creator & ML Engineer',
    year: '2026',
    featured: true,
    layout: 'full',
    accentGradient: 'from-sky-300/20 via-blue-400/10 to-transparent',
    tag: 'RAG · KUBERNETES · CI/CD',
    duration: 'Production Build',
    status: 'Live · AWS EC2 + k3s',
    scope: 'Retrieval API, Citations, Docker, k3s, CI',
    company: 'Open Source',
    disciplines: ['RAG Systems', 'REST APIs', 'Cloud Deployment', 'CI/CD'],
    tools: ['Python', 'FastAPI', 'TF-IDF Cosine', 'Docker', 'k3s', 'AWS EC2', 'GitHub Actions'],
    credits: 'github.com/Snehatyagi2/docuquery',
    summary:
      'Built for audit, compliance, and consulting workflows where hallucinated claims are unacceptable. Indexes multi-page PDFs and text documents while preserving 1-based page numbers across overlapping chunks to return verifiable, page-cited answers with relevance scores and query latency.',
    highlights: [
      { label: 'Infra', value: 'AWS + k3s' },
      { label: 'Citations', value: '1-Based Page' },
      { label: 'CI/CD', value: 'GH Actions' },
    ],
    visualType: 'vector',
    repoUrl: 'https://github.com/Snehatyagi2/docuquery',
    externalUrl: 'https://docuquery-api-vs52.onrender.com/',
    sections: [
      {
        num: '01',
        id: 'problem',
        heading: 'Every claim in enterprise AI must be traceable',
        body: 'Standard LLM chat interfaces frequently drop sources or fabricate page references. DocuQuery enforces grounded answers by tracking exact 1-based page metadata through every overlapping chunk.',
      },
      {
        num: '02',
        id: 'architecture',
        heading: 'Verifiable retrieval with relevance & latency telemetry',
        body: 'Documents are ingested into overlapping indexed chunks, queried via TF-IDF cosine similarity, and returned with exact passage snippets, page citations, similarity scores, and measured query latency.',
        diagramType: 'rag',
        caption: 'Enlarge: DocuQuery PDF ingestion → page-preserved chunking → cited API response',
      },
      {
        num: '03',
        id: 'deployment',
        heading: 'Containerized on Docker, k3s & AWS EC2 with CI',
        body: 'Automated via GitHub Actions CI and shipped with Docker + k3s orchestration on AWS EC2 alongside a Render cloud backup and OpenAPI Swagger docs.',
      },
    ],
  },
  {
    slug: 'guava',
    title: 'Guava',
    subtitle: 'Token reduction engine, AST slicer, RepoGraph PageRank & MCP server for AI agents',
    role: 'Creator & AI Systems',
    year: '2026',
    featured: true,
    layout: 'half',
    accentGradient: 'from-emerald-300/20 via-teal-400/10 to-transparent',
    tag: 'AGENT INFRA · MCP',
    duration: 'Dec 2026',
    status: 'Open Source',
    scope: 'Context Compression, Model Routing, MCP',
    company: 'Open Source',
    disciplines: ['Context Engineering', 'MCP Protocol', 'AST Analysis', 'Token Profiling'],
    tools: ['Python', 'AST', 'PageRank', 'JSON-RPC 2.0 MCP', 'tiktoken'],
    credits: 'github.com/Snehatyagi2/Guava',
    summary:
      '“Why use many token when few token do trick.” Guava makes AI coding agents say less and read less—without touching prompts or losing exact code—using AST slicing, RepoGraph PageRank, HybridMemoryManager, complexity-based tier routing, a stdio MCP server, and a 4-bucket BPE cost profiler.',
    highlights: [
      { label: 'Core Modules', value: '5 Engines' },
      { label: 'Protocol', value: 'MCP 2.0' },
      { label: 'Router', value: '3-Tier' },
    ],
    visualType: 'policy',
    repoUrl: 'https://github.com/Snehatyagi2/Guava',
    sections: [
      {
        num: '01',
        id: 'why',
        heading: 'Cutting agent token bloat without losing accuracy',
        body: 'Coding agents routinely burn massive context windows on noisy logs, irrelevant files, and verbose chatter. Guava trims input and output overhead deterministically before tokens ever hit the model.',
      },
      {
        num: '02',
        id: 'modules',
        heading: 'AST slicing, RepoGraph PageRank & model routing',
        body: 'Combines ASTSlicer, RepoGraph ranking, trim_logs, HybridMemoryManager, a complexity-based model router (fast / standard / frontier), cache-aligned session prompts, and a BPE token/cost profiler.',
        diagramType: 'evals',
        caption: 'Enlarge: Guava context compression, routing, and stdio MCP server architecture',
      },
    ],
  },
  {
    slug: 'code-red',
    title: 'code-red',
    subtitle: 'Three-agent Red Team → Blue Team → Mediator security audit & verified patch loop',
    role: 'Creator & Agent Architect',
    year: '2026',
    featured: true,
    layout: 'half',
    accentGradient: 'from-violet-300/20 via-fuchsia-400/10 to-transparent',
    tag: 'MULTI-AGENT SECURITY',
    duration: 'Dec 2026',
    status: 'Open Source',
    scope: 'Multi-Agent Loop, AST Pre-filter, Test Proofs',
    company: 'Open Source',
    disciplines: ['Multi-Agent Systems', 'AppSec Automation', 'Verification Loops', 'AST Caching'],
    tools: ['Python', 'SHA-256 Cache', 'CWE/OWASP', 'Git Branching'],
    credits: 'github.com/Snehatyagi2/code-red',
    summary:
      'Turns "code red" into an evidence-cited security audit with fail-before / pass-after regression proofs. Separates offensive discovery, minimal patching, and independent judging across a hard 3-round loop with a zero-token local AST pre-filter.',
    highlights: [
      { label: 'Architecture', value: '3-Agent' },
      { label: 'Pre-Filter', value: '0 Tokens' },
      { label: 'Round Cap', value: 'Hard 3' },
    ],
    visualType: 'edge',
    repoUrl: 'https://github.com/Snehatyagi2/code-red',
    sections: [
      {
        num: '01',
        id: 'problem',
        heading: 'Stopping AI reviewers from rubber-stamping their own fixes',
        body: 'Single-prompt AI security audits hallucinate findings or claim patches work without running tests. code-red enforces strict role separation between Red Team, Blue Team, and an independent Mediator.',
      },
      {
        num: '02',
        id: 'loop',
        heading: 'Zero-token AST pre-filter & fail-before / pass-after proofs',
        body: 'Runs a SHA-256-cached local AST pre-filter before spending LLM tokens, tags findings with exact file:line and CWE/OWASP references, patches on an isolated git branch, and verifies strictly from raw terminal output.',
        diagramType: 'policy',
        caption: 'Enlarge: code-red Red Team → Blue Team → Mediator verified security loop',
      },
    ],
  },
];

export const EARLIER_WORK: EarlierWorkItem[] = [
  {
    company: 'AI Solutions Startup',
    description: 'Building real-time voice calling agent (voice_engine) with vector DBs, LLM observability & fallback agent routing',
    year: '2026',
    url: 'https://github.com/Snehatyagi2/voice_engine',
  },
  {
    company: 'WiDS (Stanford-Affiliated)',
    description: 'Club Lead — mentoring peers & organizing hands-on data science/AI initiatives',
    year: '2026',
  },
  {
    company: 'GDG Chapter · IILM University',
    description:
      'Events & Management Lead (2025–26) — led HackO’Clock 2.0, GDG’s flagship 24-hour offline hackathon (Unstop screening, Google tech stack, UN SDG tracks) after organizing HackO’Clock 1.0 as a team member',
    year: '2025–26',
  },
  {
    company: 'UncertaCat (Collaborative)',
    description: 'Retinal cataract screening, severity grading, epistemic uncertainty & hospital UDA (merged from UmarIqbal000/UncertaCat-Modules, 5-dataset pipeline, HF Spaces)',
    year: '2026',
    url: 'https://github.com/Snehatyagi2/UncertaCat-Modules',
  },
  {
    company: 'AQI Intelligence System',
    description: 'Satellite data downscaling (Random Forest + CAMS/Open-Meteo) & 7-day GradientBoosting AQI forecasting',
    year: '2026',
    url: 'https://github.com/Snehatyagi2/Downscaling_of_satellitedata_for_aqi',
  },
  {
    company: 'Financial Risk Analysis',
    description: 'Customer financial behavior analysis & predictive risk scoring model',
    year: '2026',
    url: 'https://github.com/Snehatyagi2/customer-financial-risk-analysis1',
  },
  {
    company: 'Logistics KPI Optimization',
    description: 'Python pipeline analyzing and optimizing operational logistics KPIs',
    year: '2026',
    url: 'https://github.com/Snehatyagi2/logistics-kpi-optimization',
  },
  {
    company: 'EasyPeasy Dashboard',
    description: 'Interactive web dashboard build',
    year: '2026',
    url: 'https://github.com/Snehatyagi2/EasyPeasy_Dashboard',
  },
  {
    company: 'Baldness Prediction ML',
    description: 'End-to-end tabular ML classification notebook',
    year: '2026',
    url: 'https://github.com/Snehatyagi2/baldness-prediction-ml',
  },
  {
    company: 'LeetCode C++ Archive',
    description: 'Consistent DSA problem-solving log synced via LeetHub',
    year: '2026',
    url: 'https://github.com/Snehatyagi2/Leetcode_c-',
  },
  {
    company: 'ArtDuniya',
    description: 'Live portfolio web template deployed on Vercel',
    year: '2025',
    url: 'https://artduniya.vercel.app',
  },
];

export const LAB_ITEMS: LabItem[] = [
  {
    id: 'voice-engine',
    title: 'voice_engine',
    category: 'VOICE AI',
    year: '2026',
    description: 'Real-time Python voice calling agent server with vector DB retrieval, LLM observability, and fallback agent routing.',
    status: 'LIVE',
    featured: true,
    href: 'https://github.com/Snehatyagi2/voice_engine',
    palette: ['#0f172a', '#3b82f6', '#22d3ee'],
    tech: ['Python', 'Vector Databases', 'LLM Observability', 'Fallback Agents', 'app_server.py', 'Voice AI'],
    notes: 'Core server + frontend scaffolding powering real-time conversational calling agents backed by vector database retrieval, LLM observability, and resilient fallback agent routing.',
  },
  {
    id: 'uncertacat',
    title: 'UncertaCat',
    category: 'MEDICAL AI · COLLAB',
    year: '2026',
    description: 'Collaborative cataract screening & epistemic uncertainty pipeline with two-stage hospital domain adaptation (merged/forked from UmarIqbal000).',
    status: 'RESEARCH',
    href: 'https://github.com/Snehatyagi2/UncertaCat-Modules',
    palette: ['#052e16', '#10b981', '#6ee7b7'],
    tech: ['PyTorch', 'Torchvision', 'Gradio', 'UDA'],
    notes: 'Includes 5-dataset ingestion, notebooks v1–v6, 22-page project report PDF, and a live Hugging Face Space demo.',
  },
  {
    id: 'aqi-intelligence',
    title: 'AQI Downscaling',
    category: 'GEOSPATIAL ML',
    year: '2026',
    description: 'EPA-standard AQI engine combining CAMS/Open-Meteo satellite downscaling with Random Forest & 7-day GradientBoosting forecasting.',
    status: 'LIVE',
    href: 'https://github.com/Snehatyagi2/Downscaling_of_satellitedata_for_aqi',
    palette: ['#172554', '#60a5fa', '#e0f2fe'],
    tech: ['Python', 'Streamlit', 'scikit-learn', 'Open-Meteo'],
    notes: 'Complete v2.0 rewrite delivering deterministic EPA readings, probabilistic forecasts, and spatial maps.',
  },
  {
    id: 'fin-risk',
    title: 'Financial Risk',
    category: 'APPLIED ML',
    year: '2026',
    description: 'Customer financial behavior analysis and predictive risk scoring model in Jupyter.',
    status: 'PROTOTYPE',
    href: 'https://github.com/Snehatyagi2/customer-financial-risk-analysis1',
    palette: ['#1e1b4b', '#a855f7', '#ec4899'],
    tech: ['Python', 'Pandas', 'Jupyter', 'Risk Modeling'],
    notes: 'Explores feature engineering and scoring for financial risk segmentation.',
  },
];

export const ESSAYS: EssayItem[] = [
  {
    id: 'from-medicine-to-ai',
    date: 'Apr 2026',
    title: 'From Pre-Med to AI Engineering',
    excerpt:
      'Why spending two years studying human biology changed the way I think about uncertainty, failure modes, and trustworthy machine learning.',
    readTime: '4 min read',
    featured: true,
    content: [
      'In 11th and 12th grade, I was on the medical track. I learned quickly that biology is messy, diagnostics live in probabilities, and saying "I am not sure—let’s run another test" is often the smartest, safest decision you can make.',
      'When I pivoted into Computer Science Engineering specializing in AI, that instinct came right along with me. It is why AudioTruth exposes 14 forensic telemetry metrics instead of a bare percentage, why DocuQuery cites exact page numbers, and why UncertaCat quantifies clinical uncertainty.',
      'I build AI like someone who remembers that real people sit on the other side of every prediction.',
    ],
  },
  {
    id: 'why-i-built-guava',
    date: 'Dec 2026',
    title: 'Why Use Many Token When Few Do Trick',
    excerpt:
      'Notes from building Guava—using AST slicing, RepoGraph PageRank, and MCP servers to keep AI coding agents sharp and cheap.',
    readTime: '3 min read',
    content: [
      'Most agent token bills aren’t caused by hard reasoning—they’re caused by dumping entire log files and untouched source code into the prompt.',
      'With Guava, I stripped out noise deterministically before the LLM even reads a line, cutting bloat while keeping code exact.',
    ],
  },
  {
    id: 'multi-agent-verification',
    date: 'Dec 2026',
    title: 'Never Let an Agent Grade Its Own Patch',
    excerpt:
      'What building code-red taught me about separating offensive discovery, minimal patching, and independent test verification.',
    readTime: '3 min read',
    content: [
      'When you ask a single prompt to find and fix a security bug, it happily hallucinates a passing verdict. Splitting Red Team, Blue Team, and an independent Mediator forced every claim to prove itself in raw terminal output.',
    ],
  },
];

export const CLONE_COMMANDS: CloneCommand[] = [
  {
    command: '/the short version',
    label: '/the short version',
    response:
      'Plot twist: Tyagi traded pre-med textbooks for PyTorch tensors! Now she’s a 3rd-year CS (AI) student in Greater Noida shipping AudioTruth (live), DocuQuery (AWS + k3s), Guava (MCP token engine), code-red (3-agent security), and voice agents at an AI startup.',
  },
  {
    command: '/superpowers',
    label: '/superpowers',
    response:
      'Reads a paper before lunch, ships a working app before dinner, and debugs the demo without breaking a sweat. Fast learner, relentless builder, and Lead of WiDS (Stanford-affiliated).',
  },
  {
    command: '/show me the work',
    label: '/show me the work',
    response:
      'Top 4 flagship picks: 1) AudioTruth (live deepfake forensics on Vercel), 2) DocuQuery (page-cited RAG on AWS EC2 + k3s), 3) Guava (AST/PageRank token reduction + MCP server), and 4) code-red (3-agent Red/Blue/Mediator security loop).',
  },
  {
    command: '/ai stack',
    label: '/ai stack',
    response:
      'Python, PyTorch, FastAPI, Docker, k3s, AWS EC2, MCP (JSON-RPC 2.0), LangGraph, WebRTC, scikit-learn, Spectral DSP, Hugging Face, GitHub Actions CI, TypeScript, and C++.',
  },
  {
    command: '/pre-med to AI',
    label: '/pre-med to AI',
    response:
      'Plot twist with receipts: she started on the pure PCB medical track in 11th, realized engineering was her real calling in 12th, prepared for CBSE Mathematics in just two months, cleared it to become PCMB, and earned her spot in CS & AI Engineering at IILM University. Not a detour—proof she adapts fast and ships under pressure.',
  },
  {
    command: '/audiotruth',
    label: '/audiotruth',
    response:
      'Born while teaching kids about sound waves! She spotted the uncanny uniformity in AI speech vs. organic human waves, dove into forensics research (incl. AlBadawy et al., IEEE on HOS bicoherence phase decoupling), tackled background-noise interference via SNR/silence telemetry, and shipped audiotruth.vercel.app with 14 forensic signals and 4s sliding windows.',
  },
  {
    command: '/what\'s next',
    label: '/what\'s next',
    response:
      'Hunting for an AI Engineer fresher role, internship, freelance build, or founding team where she can move fast and ship real products—especially open to relocating abroad.',
  },
  {
    command: '/hiring for a role?',
    label: '/hiring for a role?',
    response:
      'Short answer: yes! Email snehaatyagi2@gmail.com, check github.com/Snehatyagi2, or head to /contact to send a message right into her inbox.',
  },
];

export interface MentorGuideItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  tips: string[];
}

export const MENTOR_GUIDES: MentorGuideItem[] = [
  {
    id: 'non-traditional-pivot',
    tag: 'CAREER PIVOT',
    title: 'Breaking into AI from a Non-Traditional Path',
    summary:
      'I switched from pure PCB medical studies in 11th to PCMB in 12th by clearing CBSE Math in two months. Here is how to catch up fast without impostor syndrome.',
    tips: [
      'Pick linear algebra, probability, and Python fundamentals before chasing trendy agent frameworks.',
      'Build one small end-to-end project every two weeks—real bugs teach more than 20 playlists.',
      'Turn your previous background into an unfair edge (mine helped drive UncertaCat & AudioTruth).',
    ],
  },
  {
    id: 'beyond-api-wrappers',
    tag: 'AI ENGINEERING',
    title: 'Don’t Just Call LLM APIs—Build the Engine',
    summary:
      'Thousands of freshers wrap the same prompt in a UI. Stand out by showing cost awareness, deterministic fallbacks, and real evaluation.',
    tips: [
      'Ask first: can AST parsing, DSP, regex, caching, or classical ML solve this before spending tokens?',
      'Always measure latency, retrieval recall, and failure modes—put real numbers in your README.',
      'Deploy at least one project properly with Docker, CI, or cloud hosting so recruiters can click it live.',
    ],
  },
  {
    id: 'college-friends-guide',
    tag: 'COLLEGE & COMMUNITY',
    title: 'Navigating College Together (Juniors & Friends)',
    summary:
      'College gets way lighter—and way more ambitious—when you surround yourself with the right friends and share everything you learn with juniors.',
    tips: [
      'Build a tight circle of friends who debug together at 2 AM, share opportunities honestly, and celebrate each other’s wins.',
      'Join or lead campus communities like WiDS and GDG—your network in college becomes your first startup or research crew.',
      'Ask seniors early, don’t suffer in silence on coursework or placements, and pay it forward to the next batch.',
    ],
  },
  {
    id: 'hackathon-playbook',
    tag: 'HACKATHONS & CLUBS',
    title: 'Winning & Leading Hackathons (HackO’Clock Lessons)',
    summary:
      'Field notes from helping organize HackO’Clock 1.0, leading HackO’Clock 2.0 at GDG IILM, and mentoring peers through WiDS.',
    tips: [
      'Scope ruthlessly: one crisp, working live demo beats five half-wired slides every time.',
      'Solve a painful, observable friction point—judges instantly recognize real engineering over buzzwords.',
      'Keep your team calm, cheerful, and aligned on the finish line; vibes decide who ships at 3 AM.',
    ],
  },
];

export const SECTION_NUDGES: Record<string, string> = {
  hero: 'psst. press space to talk to Tyagi',
  work: 'psst. check out AudioTruth live',
  earlier: 'psst. ask about UncertaCat or AQI ML',
  labs: 'psst. peek at voice_engine',
  writing: 'psst. read pre-med to AI',
  mentorship: 'psst. need fresher AI guidance?',
  footer: 'psst. open to roles abroad',
};
