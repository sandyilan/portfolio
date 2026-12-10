import {
  GITHUB_ACTIVITY,
  PROFILE,
  getFallbackContributionWeeks,
  type ContributionDay,
  type RepoActivity,
} from "@/data/portfolio";

export interface LiveGithubProfile {
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  repositories: number;
  followers: number;
}

export interface PinnedRepo {
  fullName: string;
  name: string;
  description: string;
  language: string;
  url: string;
}

export interface LiveGithubData {
  profile: LiveGithubProfile;
  pinnedRepos: PinnedRepo[];
  totalContributions: number;
  weeks: ContributionDay[][];
  monthLabels: string[];
  recentMonth: string;
  totalRecentCommits: number;
  activeRepoCount: number;
  repos: RepoActivity[];
  otherRepoCount: number;
  otherCommits: number;
  syncedAt: string;
  isLive: boolean;
}

const USERNAME = GITHUB_ACTIVITY.username;

function getFallbackData(): LiveGithubData {
  return {
    profile: {
      name: PROFILE.socials.github.name,
      handle: PROFILE.socials.github.handle,
      avatar: PROFILE.socials.github.avatar,
      bio: PROFILE.socials.github.bio,
      repositories: 19,
      followers: 7,
    },
    pinnedRepos: [
      {
        fullName: "sandyilan/databridge-ai-onboarding",
        name: "databridge-ai-onboarding",
        description:
          "AI-assisted customer data onboarding platform that maps, validates, and stores shipment CSV/Excel files with human review.",
        language: "Python",
        url: "https://github.com/sandyilan/databridge-ai-onboarding",
      },
      {
        fullName: "sandyilan/resolveai-agentic-ops",
        name: "resolveai-agentic-ops",
        description:
          "Safe agentic operations assistant with local policy retrieval, human approval workflows, and audit logging.",
        language: "Python",
        url: "https://github.com/sandyilan/resolveai-agentic-ops",
      },
      {
        fullName: "sandyilan/docsure-regulated-document-ai",
        name: "docsure-regulated-document-ai",
        description:
          "Regulated document-intelligence platform with local AI extraction, confidence-based human review, tenant isolation, and audit logs.",
        language: "Python",
        url: "https://github.com/sandyilan/docsure-regulated-document-ai",
      },
      {
        fullName: "sandyilan/sabuhft",
        name: "sabuhft",
        description:
          "Python market-making simulator that adapts quotes to inventory and adverse fills, then benchmarks performance against a fixed-spread strategy on a reproducible tape with informed and noise takers.",
        language: "Rust",
        url: "https://github.com/sandyilan/sabuhft",
      },
      {
        fullName: "sandyilan/oprepo",
        name: "oprepo",
        description:
          "Matching developers to repositories they’ll love contributing to.",
        language: "TypeScript",
        url: "https://github.com/sandyilan/oprepo",
      },
    ],
    totalContributions: GITHUB_ACTIVITY.totalContributions,
    weeks: getFallbackContributionWeeks(),
    monthLabels: [
      "Dec",
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
    ],
    recentMonth: GITHUB_ACTIVITY.recentMonth,
    totalRecentCommits: 28,
    activeRepoCount: 6,
    repos: GITHUB_ACTIVITY.repos,
    otherRepoCount: GITHUB_ACTIVITY.otherRepoCount,
    otherCommits: GITHUB_ACTIVITY.otherCommits,
    syncedAt: new Date().toISOString(),
    isLive: false,
  };
}

function parseCountFromTooltip(text: string): number {
  const trimmed = text.trim();
  if (/^no\s+contributions/i.test(trimmed)) return 0;
  const match = trimmed.match(/^(\d+)\s+contribution/i);
  return match ? parseInt(match[1], 10) : 0;
}

function parseContributionsHtml(html: string): {
  totalContributions: number;
  weeks: ContributionDay[][];
  monthLabels: string[];
} | null {
  const totalMatch = html.match(
    /id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?/i
  );
  if (!totalMatch) return null;
  const totalContributions = parseInt(totalMatch[1].replace(/,/g, ""), 10);

  // Extract tooltip counts keyed by component id
  const tooltipCounts = new Map<string, number>();
  const tooltipRegex =
    /<tool-tip[^>]*\bfor="(contribution-day-component-[^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi;
  let ttMatch: RegExpExecArray | null;
  while ((ttMatch = tooltipRegex.exec(html)) !== null) {
    tooltipCounts.set(ttMatch[1], parseCountFromTooltip(ttMatch[2]));
  }

  // Extract day cells
  const cellRegex =
    /<td[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*\bid="(contribution-day-component-(\d+)-(\d+))"[^>]*\bdata-level="([0-4])"[^>]*>/gi;
  const cellsByCol = new Map<number, Map<number, ContributionDay>>();
  let maxCol = 0;

  let cellMatch: RegExpExecArray | null;
  while ((cellMatch = cellRegex.exec(html)) !== null) {
    const date = cellMatch[1];
    const id = cellMatch[2];
    const row = parseInt(cellMatch[3], 10); // 0=Sun..6=Sat
    const col = parseInt(cellMatch[4], 10); // week index
    const level = parseInt(cellMatch[5], 10) as ContributionDay["level"];
    const count = tooltipCounts.get(id) ?? 0;

    if (col > maxCol) maxCol = col;
    if (!cellsByCol.has(col)) cellsByCol.set(col, new Map());
    cellsByCol.get(col)!.set(row, { date, count, level });
  }

  if (cellsByCol.size === 0) return null;

  const weeks: ContributionDay[][] = [];
  for (let col = 0; col <= maxCol; col++) {
    const rowMap = cellsByCol.get(col);
    const week: ContributionDay[] = [];
    for (let row = 0; row < 7; row++) {
      const cell = rowMap?.get(row);
      if (cell) {
        week.push(cell);
      }
    }
    if (week.length > 0) {
      weeks.push(week);
    }
  }

  // Extract month labels from header
  const monthLabels: string[] = [];
  const labelRegex =
    /<td[^>]*class="ContributionCalendar-label"[^>]*>[\s\S]*?<span aria-hidden="true"[^>]*>([^<]+)<\/span>/gi;
  let lblMatch: RegExpExecArray | null;
  while ((lblMatch = labelRegex.exec(html)) !== null) {
    monthLabels.push(lblMatch[1].trim());
  }

  return {
    totalContributions,
    weeks,
    monthLabels:
      monthLabels.length >= 10
        ? monthLabels.slice(0, 12)
        : [
            "Dec",
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
          ],
  };
}

function parsePinnedReposHtml(html: string): PinnedRepo[] {
  const results: PinnedRepo[] = [];
  const itemRegex =
    /<li[^>]*class="[^"]*pinned-item-list-item[^"]*"[^>]*>([\s\S]*?)<\/li>/gi;
  let match: RegExpExecArray | null;
  while ((match = itemRegex.exec(html)) !== null) {
    const block = match[1];
    const hrefMatch = block.match(/href="\/([^"/]+\/[^"/]+)"/);
    if (!hrefMatch) continue;
    const fullName = hrefMatch[1];
    const name = fullName.split("/")[1] || fullName;
    const descMatch = block.match(
      /<p[^>]*class="[^"]*pinned-item-desc[^"]*"[^>]*>([\s\S]*?)<\/p>/i
    );
    const langMatch = block.match(
      /itemprop="programmingLanguage"[^>]*>([^<]+)</i
    );
    const description = descMatch
      ? descMatch[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
      : "";
    const language = langMatch ? langMatch[1].trim() : "";

    results.push({
      fullName,
      name,
      description,
      language,
      url: `https://github.com/${fullName}`,
    });
  }
  return results;
}

function getGithubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "sandyilan-portfolio",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function getLiveGithubData(
  forceFresh = false
): Promise<LiveGithubData> {
  const fallback = getFallbackData();
  const fetchOptions: RequestInit & { next?: { revalidate?: number } } =
    forceFresh
      ? { cache: "no-store" }
      : { next: { revalidate: 300 } };

  try {
    const headers = getGithubHeaders();

    const [contribRes, profileRes, userRes, reposRes] = await Promise.all([
      fetch(`https://github.com/users/${USERNAME}/contributions`, {
        ...fetchOptions,
        headers: { "User-Agent": "sandyilan-portfolio" },
      }),
      fetch(`https://github.com/${USERNAME}`, {
        ...fetchOptions,
        headers: { "User-Agent": "sandyilan-portfolio" },
      }),
      fetch(`https://api.github.com/users/${USERNAME}`, {
        ...fetchOptions,
        headers,
      }),
      fetch(
        `https://api.github.com/users/${USERNAME}/repos?sort=pushed&per_page=10`,
        {
          ...fetchOptions,
          headers,
        }
      ),
    ]);

    let pinnedRepos = fallback.pinnedRepos;
    if (profileRes.ok) {
      const profileHtml = await profileRes.text();
      const parsedPins = parsePinnedReposHtml(profileHtml);
      if (parsedPins.length > 0) {
        pinnedRepos = parsedPins;
      }
    }

    let totalContributions = fallback.totalContributions;
    let weeks = fallback.weeks;
    let monthLabels = fallback.monthLabels;
    let isLive = false;

    if (contribRes.ok) {
      const html = await contribRes.text();
      const parsed = parseContributionsHtml(html);
      if (parsed) {
        totalContributions = parsed.totalContributions;
        weeks = parsed.weeks;
        monthLabels = parsed.monthLabels;
        isLive = true;
      }
    }

    const profile = { ...fallback.profile };
    if (userRes.ok) {
      const userJson = (await userRes.json()) as {
        name?: string;
        login?: string;
        avatar_url?: string;
        bio?: string;
        public_repos?: number;
        followers?: number;
      };
      profile.name = userJson.name || profile.name;
      profile.handle = userJson.login || profile.handle;
      profile.bio = userJson.bio || profile.bio;
      profile.repositories =
        typeof userJson.public_repos === "number"
          ? userJson.public_repos
          : profile.repositories;
      profile.followers =
        typeof userJson.followers === "number"
          ? userJson.followers
          : profile.followers;
      isLive = true;
    }

    // Compute current month window for repo commit activity
    const now = new Date();
    const monthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    );
    const recentMonth = now.toLocaleString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });

    let repos = fallback.repos;
    let totalRecentCommits = fallback.totalRecentCommits;
    let activeRepoCount = fallback.activeRepoCount;
    let otherRepoCount = fallback.otherRepoCount;
    let otherCommits = fallback.otherCommits;

    if (reposRes.ok) {
      const repoList = (await reposRes.json()) as Array<{
        full_name: string;
        html_url: string;
        pushed_at: string;
      }>;

      const activeThisMonth = repoList.filter(
        (r) => new Date(r.pushed_at) >= monthStart
      );

      if (activeThisMonth.length > 0) {
        const commitCounts = await Promise.all(
          activeThisMonth.slice(0, 8).map(async (repo) => {
            try {
              const cRes = await fetch(
                `https://api.github.com/repos/${repo.full_name}/commits?since=${monthStart.toISOString()}&per_page=100`,
                {
                  ...fetchOptions,
                  headers,
                }
              );
              if (!cRes.ok) return { repo, commits: 0 };
              const commits = (await cRes.json()) as unknown[];
              return {
                repo,
                commits: Array.isArray(commits) ? commits.length : 0,
              };
            } catch {
              return { repo, commits: 0 };
            }
          })
        );

        const withCommits = commitCounts
          .filter((item) => item.commits > 0)
          .sort((a, b) => b.commits - a.commits);

        if (withCommits.length > 0) {
          const topFour = withCommits.slice(0, 4);
          const rest = withCommits.slice(4);
          repos = topFour.map((item) => ({
            repo: item.repo.full_name,
            commits: item.commits,
            url: item.repo.html_url,
          }));
          activeRepoCount = withCommits.length;
          totalRecentCommits = withCommits.reduce(
            (sum, item) => sum + item.commits,
            0
          );
          otherRepoCount = rest.length;
          otherCommits = rest.reduce((sum, item) => sum + item.commits, 0);
          isLive = true;
        }
      }
    }

    return {
      profile,
      pinnedRepos,
      totalContributions,
      weeks,
      monthLabels,
      recentMonth,
      totalRecentCommits,
      activeRepoCount,
      repos,
      otherRepoCount,
      otherCommits,
      syncedAt: new Date().toISOString(),
      isLive,
    };
  } catch {
    return fallback;
  }
}
