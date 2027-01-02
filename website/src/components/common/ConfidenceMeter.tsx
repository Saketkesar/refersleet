import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface ConfidenceMeterProps {
  score?: number;
  totalVotes?: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({
  showLabel = true,
  size = 'md'
}) => {
  if (size === 'sm') {
    return (
      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-ok-tint text-ok border border-ok">
        <ShieldCheck className="w-3 h-3 text-ok" />
        <span>Verified</span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-3 bg-panel rounded-lg border border-line text-sm">
      <div className="flex items-center gap-1.5 text-ink font-medium">
        <ShieldCheck className="w-4 h-4 text-ok" />
        <span>Verified by Community</span>
      </div>
      <span className="text-xs text-ok font-medium bg-ok-tint px-2 py-0.5 rounded">
        Active & Verified
      </span>
    </div>
  );
};
