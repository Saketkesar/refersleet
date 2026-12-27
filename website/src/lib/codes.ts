import type { AlternativeCode, Referral } from '../types';

export function getCodePool(referral: Referral): AlternativeCode[] {
  const seen = new Set<string>();
  const pool: AlternativeCode[] = [];

  if (Array.isArray(referral.alternative_codes)) {
    for (const entry of referral.alternative_codes) {
      const normalized = entry.code.trim().toUpperCase();
      if (!normalized || seen.has(normalized)) continue;
      seen.add(normalized);
      pool.push(entry);
    }
  }

  if (referral.code) {
    const normalized = referral.code.trim().toUpperCase();
    if (normalized && !seen.has(normalized)) {
      pool.push({
        code: referral.code,
        submitted_by: referral.submitted_by?.username || 'saketkesar',
        note: 'Verified referral code',
      });
    }
  }

  return pool;
}

export function pickRandomCode(pool: AlternativeCode[], excludeCode?: string): AlternativeCode | null {
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];

  const candidates = excludeCode
    ? pool.filter((item) => item.code !== excludeCode)
    : pool;
  const source = candidates.length > 0 ? candidates : pool;
  const index = Math.floor(Math.random() * source.length);
  return source[index];
}
