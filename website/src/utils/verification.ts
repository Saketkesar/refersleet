import type { Referral } from '../types';

export function isVerified(referral: Referral) {
  const status = referral.verification?.status;
  return status === 'community-verified' || status === 'official-verified';
}

export function formatDate(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function verificationLabel(referral: Referral) {
  switch (referral.verification?.status) {
    case 'community-verified':
    case 'official-verified':
      return `Checked ${formatDate(referral.last_verified)}`;
    case 'stale': return 'Needs a re-check';
    case 'flagged': return 'Reported broken';
    default: return 'Not checked yet';
  }
}
