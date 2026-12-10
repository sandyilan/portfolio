export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  details: string;
  tags: string[];
  image: string;
  imageClass?: string;
  color: string;
  link?: string;
  codeLink?: string;
  date: string;
  badge?: string;
  status?: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  location: string;
  period: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface RepoActivity {
  repo: string;
  commits: number;
  url: string;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export const PROFILE = {
  name: "Sabarish Sandilyan",
  phonetic: "/sa·ba·rish · san·di·lyan/",
  handle: "sandyilan",
  email: "sabarish.sandilyan12@gmail.com",
  phone: "+91 9080111761",
  location: "Andhra Pradesh, India",
  roles: [
    "AI Engineer",
    "Full-Stack Builder",
    "sandyilan",
    "B.Tech CSE '27",
    "Systems & Ops",
  ],
  bio: [
    "I build AI systems and full-stack platforms from prototype to production. Currently pursuing a B.Tech in Computer Science & Engineering at VIT-AP (2023–2027).",
    "Focused on agentic workflows, structured data onboarding pipelines, evaluation harnesses, and multi-tenant Kubernetes deployments with observability built in.",
    "Open to software & AI engineering roles. Come say hi.",
  ],
  socials: {
    x: {
      href: "https://x.com/sandyilan",
      label: "X",
      name: "Sabarish Sandilyan",
      handle: "@sandyilan",
      avatar: "/avatar-x.png",
      bio: "AI engineering, agentic systems, and full-stack infrastructure.",
    },
    github: {
      href: "https://github.com/sandyilan",
      label: "GitHub",
      name: "sabarish sandilyan",
      handle: "sandyilan",
      avatar: "/avatar-github.png",
      bio: "Forward Deployed Engineer",
      stats: [
        { label: "Repositories", value: "19" },
        { label: "Followers", value: "7" },
      ],
    },
    linkedin: {
      href: "https://www.linkedin.com/in/sandyilan",
      label: "LinkedIn",
      name: "Sabarish Sandilyan",
      handle: "in/sandyilan",
      avatar: "/avatar-linkedin.png",
      bio: "B.Tech CSE at VIT-AP · AI Systems, FastAPI, LangGraph, Kubernetes.",
    },
  },
};

export const PROJECTS: ProjectItem[] = [
  {
    id: "databridge",
    title: "DataBridge",
    description: "Customer data onboarding platform.",
    details: [
      "Built a platform to onboard messy customer CSV/Excel exports (inconsistent columns, dates, duplicates) into a clean, queryable Postgres system",
      "Implemented file upload, schema detection, and column mapping with LLM-suggested mappings confirmed by a human reviewer",
      "Designed validation and cleaning rules with clear error reports written for non-technical customers",
      "Created a re-runnable, logged pipeline and a dashboard showing data quality and key metrics (synthetic data)",
    ].join("\n"),
    tags: ["Python", "FastAPI", "PostgreSQL", "Polars", "Streamlit", "Docker"],
    image: "/logo-databridge.svg",
    imageClass: "w-6 h-6",
    color: "#e05a33",
    codeLink: "https://github.com/sandyilan/databridge-ai-onboarding",
    date: "Dec 2026",
    badge: "9 commits",
  },
  {
    id: "resolveai",
    title: "ResolveAI",
    description: "Agentic ops assistant with enterprise integrations.",
    details: [
      "Built an AI agent with tool use across mock Zendesk/Jira, CRM, and a pgvector RAG knowledge base to triage tickets and escalate when unsure",
      "Added human-in-the-loop approval for risky actions, along with guardrails and permission scoping",
      "Developed an evaluation harness with a golden dataset, automated scoring, and regression tests for prompt and model changes",
      "Instrumented traces, cost, and latency with Langfuse/OpenTelemetry; tracked resolution time, accuracy, and escalation rate",
    ].join("\n"),
    tags: ["Python", "Claude API", "LangGraph", "pgvector", "FastAPI"],
    image: "/logo-resolveai.svg",
    imageClass: "w-6 h-6",
    color: "#c4956a",
    codeLink: "https://github.com/sandyilan/resolveai-agentic-ops",
    date: "Dec 2026",
    badge: "5 commits",
  },
  {
    id: "docsure",
    title: "DocSure",
    description: "Deployable-in-customer-environment AI platform.",
    details: [
      "Built a document-intelligence system (claims, invoices, contracts) with OCR, structured extraction, confidence scores, and a reviewer UI for low-confidence fields",
      "Designed a multi-tenant architecture with RBAC, OIDC SSO via Keycloak, and audit logs for regulated environments",
      "Packaged deployment with Helm/Kubernetes and Terraform, configurable for a self-hosted model (vLLM/Ollama) or API",
      "Set up CI/CD, Prometheus/Grafana monitoring and alerting, plus a runbook and architecture/security docs for customer IT teams",
    ].join("\n"),
    tags: ["Python", "Kubernetes", "Terraform", "Keycloak", "Grafana"],
    image: "/logo-docsure.svg",
    imageClass: "w-6 h-6",
    color: "#8AA63D",
    codeLink: "https://github.com/sandyilan/docsure-regulated-document-ai",
    date: "Dec 2026",
    badge: "8 commits",
  },
  {
    id: "sabuhft",
    title: "sabuHFT",
    description: "Adaptive market-making simulator & strategy benchmark.",
    details: [
      "Market-making simulator that adapts quotes dynamically to inventory risk and adverse fills",
      "Benchmarks adaptive quoting performance against a fixed-spread strategy on a reproducible tape with informed and noise takers",
    ].join("\n"),
    tags: ["Rust", "Python", "Quantitative Simulation"],
    image: "/logo-sabuhft.svg",
    imageClass: "w-6 h-6",
    color: "#ff6b35",
    codeLink: "https://github.com/sandyilan/sabuhft",
    date: "Dec 2026",
  },
  {
    id: "oprepo",
    title: "oprepo",
    description: "Matching developers to open-source repositories.",
    details: [
      "Platform focused on matching developers to open-source repositories they will love contributing to",
      "Built with TypeScript for fast repository discovery and contributor matching",
    ].join("\n"),
    tags: ["TypeScript", "Open Source", "Matching"],
    image: "/logo-oprepo.svg",
    imageClass: "w-6 h-6",
    color: "#38bdf8",
    codeLink: "https://github.com/sandyilan/oprepo",
    date: "2026",
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: "vit-ap",
    institution: "Vellore Institute of Technology - Andhra Pradesh",
    degree: "B.Tech in Computer Science and Engineering",
    location: "Andhra Pradesh, India",
    period: "2023 – 2027 (Expected)",
  },
  {
    id: "velammal",
    institution: "Velammal Bodhi Campus",
    degree: "Higher Secondary Education (Computer Science and Mathematics)",
    location: "Tamil Nadu, India",
    period: "Completed before 2023",
  },
];

export const SKILLS: SkillGroup[] = [
  {
    category: "Languages",
    items: ["Python", "TypeScript", "SQL"],
  },
  {
    category: "Backend & Data",
    items: [
      "FastAPI",
      "REST APIs",
      "PostgreSQL",
      "pgvector",
      "pandas",
      "Polars",
      "Streamlit",
      "React",
    ],
  },
  {
    category: "AI / LLM",
    items: [
      "Claude API (Tool Use)",
      "LangGraph",
      "RAG",
      "LLM Evaluation Harnesses",
      "Guardrails",
      "OCR & Structured Extraction",
      "vLLM",
      "Ollama",
    ],
  },
  {
    category: "Cloud / DevOps",
    items: ["Docker", "Kubernetes (kind/k3s)", "Helm", "Terraform", "CI/CD"],
  },
  {
    category: "Security",
    items: ["RBAC", "SSO (OIDC)", "Keycloak", "Audit Logging", "Multi-Tenancy"],
  },
  {
    category: "Observability",
    items: ["Langfuse", "OpenTelemetry", "Prometheus", "Grafana"],
  },
];

export const GITHUB_ACTIVITY = {
  username: "sandyilan",
  profileUrl: "https://github.com/sandyilan",
  totalContributions: 68,
  periodLabel: "in the last year",
  recentMonth: "December 2026",
  recentSummary: "Created 27 commits in 6 repositories",
  repos: [
    {
      repo: "sandyilan/databridge-ai-onboarding",
      commits: 9,
      url: "https://github.com/sandyilan/databridge-ai-onboarding",
    },
    {
      repo: "sandyilan/docsure-regulated-document-ai",
      commits: 8,
      url: "https://github.com/sandyilan/docsure-regulated-document-ai",
    },
    {
      repo: "sandyilan/resolveai-agentic-ops",
      commits: 5,
      url: "https://github.com/sandyilan/resolveai-agentic-ops",
    },
    {
      repo: "sandyilan/sabuhft",
      commits: 2,
      url: "https://github.com/sandyilan/sabuhft",
    },
  ] as RepoActivity[],
  otherRepoCount: 2,
  otherCommits: 3,
};

/**
 * Generates the 53-week x 7-day GitHub contribution matrix (Dec 2025 - Dec 2026)
 * matching the contribution heatmap snapshot.
 */
export function getFallbackContributionWeeks(): ContributionDay[][] {
  const start = new Date(Date.UTC(2025, 11, 14));

  const activeCells = new Map<string, { count: number; level: 1 | 2 | 3 | 4 }>([
    ["6-2", { count: 4, level: 4 }],
    ["6-3", { count: 4, level: 4 }],
    ["19-1", { count: 3, level: 3 }],
    ["19-2", { count: 2, level: 2 }],
    ["19-3", { count: 2, level: 2 }],
    ["19-4", { count: 1, level: 1 }],
    ["19-6", { count: 1, level: 1 }],
    ["27-3", { count: 1, level: 1 }],
    ["32-3", { count: 1, level: 1 }],
    ["35-5", { count: 3, level: 3 }],
    ["45-2", { count: 2, level: 2 }],
    ["46-3", { count: 1, level: 1 }],
    ["47-4", { count: 1, level: 1 }],
    ["50-0", { count: 2, level: 2 }],
    ["51-6", { count: 9, level: 4 }],
    ["52-0", { count: 11, level: 4 }],
    ["52-3", { count: 9, level: 3 }],
    ["52-4", { count: 7, level: 2 }],
    ["52-5", { count: 4, level: 1 }],
  ]);

  const weeks: ContributionDay[][] = [];
  for (let w = 0; w < 53; w++) {
    const week: ContributionDay[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(start.getTime() + (w * 7 + d) * 86400000);
      const iso = cellDate.toISOString().slice(0, 10);
      const hit = activeCells.get(`${w}-${d}`);
      week.push({
        date: iso,
        count: hit ? hit.count : 0,
        level: hit ? hit.level : 0,
      });
    }
    weeks.push(week);
  }
  return weeks;
}
