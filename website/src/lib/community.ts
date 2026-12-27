export interface SharedVoteSummary {
  slug: string;
  working: number;
  not_working: number;
  reward_changed: number;
  last_worked_at: string | null;
}

const API_BASE = (import.meta.env.VITE_COMMUNITY_API_URL || 'https://refersleet-votes.rewardsleet.workers.dev').replace(/\/+$/, '');

export function hasCommunityApi(): boolean {
  return Boolean(API_BASE);
}

export async function fetchVoteSummary(slug: string): Promise<SharedVoteSummary | null> {
  if (!API_BASE) return null;
  try {
    const res = await fetch(`${API_BASE}/votes/${encodeURIComponent(slug)}`);
    if (!res.ok) return null;
    return (await res.json()) as SharedVoteSummary;
  } catch {
    return null;
  }
}

export async function submitSharedVote(
  slug: string,
  status: 'working' | 'not_working' | 'reward_changed'
): Promise<SharedVoteSummary | null> {
  if (!API_BASE) return null;
  try {
    const res = await fetch(`${API_BASE}/votes/${encodeURIComponent(slug)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, website: '' }),
    });
    if (!res.ok) return null;
    return (await res.json()) as SharedVoteSummary;
  } catch {
    return null;
  }
}

export function formatWorkedAgo(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return null;
  const diffMs = Date.now() - ts;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Worked just now';
  if (mins < 60) return `Worked ${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Worked ${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Worked 1 day ago';
  return `Worked ${days} days ago`;
}
