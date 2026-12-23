export const groups = {
  "Applications": { icon: "monitor", color: "#237354", tint: "#d9ecdc", guide: "/core/getting-started", text: "Set up Core, explore blocks and work with others." },
  "Compute & AI": { icon: "cpu", color: "#76531b", tint: "#fbe8ba", guide: "/core/models", text: "Run models and coordinate work across machines." },
  "Agents": { icon: "spark", color: "#6d5599", tint: "#eae1fb", guide: "/core/agents", text: "Run agents, choose tools and review permissions." },
  "Network": { icon: "layers", color: "#23637f", tint: "#dcedf6", guide: "/chain/network", text: "Follow a block through the chain and run a node." },
  "Identity": { icon: "passkey", color: "#a24a35", tint: "#f9dfd2", guide: "/sdks/identity", text: "Connect accounts, authentication and wallets." },
  "Developer tools": { icon: "code", color: "#516f16", tint: "#e8f4be", guide: "/sdks/overview", text: "Build a client, call an API or integrate payments." },
  "Organization": { icon: "doc", color: "#576372", tint: "#e1e6ec", guide: "/start/roadmap", text: "Review projects, planning and operational work." },
} as const;
export type Group = keyof typeof groups;
export type LinkItem = { title: string; url: string };
export type Status = "archived" | "blocked" | "review" | "unverified";
export interface Review {
  issues: number | null; prs: number | null; ci: string | null; markers: number | null;
  status: Status; summary: string; archiveReview: string | null;
  head: string | null; localHead: string | null; pin: string | null;
  plans: LinkItem[]; boards: LinkItem[]; openIssues: LinkItem[]; evidence: LinkItem[];
}
export interface Repo {
  name: string; title: string; group: Group; description: string; language: string | null;
  visibility: "private" | "internal" | "public"; url: string; guide?: string;
  pushedAt: string | null; work: number | null; archived: boolean;
  dependencies: string[]; review?: Review;
}
export interface Inventory {
  audience: "public" | "team"; checkedAt: string; reviewedAt: string | null;
  repos: Repo[]; boards: LinkItem[];
}
export function byGroup(repos: Repo[]) {
  return (Object.keys(groups) as Group[]).map(group => ({group, repos: repos.filter(r => r.group === group)}))
    .filter(section => section.repos.length);
}
export function findRepos(repos: Repo[], q: string) {
  const needle = q.trim().toLowerCase();
  return repos.filter(r => [r.title,r.name,r.description,r.group,r.language].join(" ").toLowerCase().includes(needle));
}
