import type { Referral } from '../types';

export function isVerified(referral: Referral) {
  const status = referral.verification?.status;
  return status === 'community-verified' || status === 'official-verified';
}

export function verificationLabel(referral: Referral) {
  switch (referral.verification?.status) {
    case 'community-verified': return 'Community verified';
    case 'official-verified': return 'Officially verified';
    case 'stale': return 'Needs review';
    case 'flagged': return 'Flagged';
    default: return 'Unverified';
  }
}
