import React, { useEffect, useState } from 'react';
import { ThumbsUp, ThumbsDown, RefreshCw, Flag, Clock } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Referral } from '../../types';
import { ReportModal } from './ReportModal';
import {
  fetchVoteSummary,
  submitSharedVote,
  formatWorkedAgo,
  type SharedVoteSummary,
} from '../../lib/community';

interface VerificationVotingProps {
  referral: Referral;
}

export const VerificationVoting: React.FC<VerificationVotingProps> = ({ referral }) => {
  const { userVotes, castVote } = useData();
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [summary, setSummary] = useState<SharedVoteSummary | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const currentVote = userVotes[referral.id];

  useEffect(() => {
    let active = true;
    fetchVoteSummary(referral.slug).then((data) => {
      if (active && data) setSummary(data);
    });
    return () => {
      active = false;
    };
  }, [referral.slug]);

  const handleVote = async (type: 'working' | 'not_working' | 'reward_changed') => {
    castVote(referral.id, type);
    setSubmitting(true);
    const updated = await submitSharedVote(referral.slug, type);
    if (updated) setSummary(updated);
    setSubmitting(false);
  };

  const workedAgo = formatWorkedAgo(summary?.last_worked_at || null);
  const workingCount = summary?.working ?? 0;
  const notWorkingCount = summary?.not_working ?? 0;
  const changedCount = summary?.reward_changed ?? 0;

  return (
    <div className="p-5 bg-page border border-line rounded-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-ink">
              Community Verification
            </h3>
            {workedAgo && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-ok-tint text-ok border border-ok">
                <Clock className="w-3 h-3" />
                {workedAgo}
              </span>
            )}
          </div>
          <p className="text-sm text-muted mt-0.5">
            Tested this recently? Help keep this program status accurate.
          </p>
        </div>

        <button
          onClick={() => setReportModalOpen(true)}
          className="text-sm text-muted hover:text-soft flex items-center gap-1"
        >
          <Flag className="w-3.5 h-3.5" />
          <span>Report issue</span>
        </button>
      </div>

      {/* Action Buttons with live shared counts */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          disabled={submitting}
          onClick={() => handleVote('working')}
          className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors flex items-center gap-1.5 disabled:opacity-60 ${
            currentVote === 'working'
              ? 'bg-ok-tint text-ok border-ok'
              : 'bg-page text-soft border-line hover:bg-panel'
          }`}
        >
          <ThumbsUp className="w-3.5 h-3.5 text-ok" />
          <span>{currentVote === 'working' ? 'It works' : 'It works'}</span>
          {workingCount > 0 && <span className=" text-xs opacity-75">({workingCount})</span>}
        </button>

        <button
          disabled={submitting}
          onClick={() => handleVote('not_working')}
          className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors flex items-center gap-1.5 disabled:opacity-60 ${
            currentVote === 'not_working'
              ? 'bg-bad-tint text-bad border-bad'
              : 'bg-page text-soft border-line hover:bg-panel'
          }`}
        >
          <ThumbsDown className="w-3.5 h-3.5 text-bad" />
          <span>Not working</span>
          {notWorkingCount > 0 && <span className=" text-xs opacity-75">({notWorkingCount})</span>}
        </button>

        <button
          disabled={submitting}
          onClick={() => handleVote('reward_changed')}
          className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors flex items-center gap-1.5 disabled:opacity-60 ${
            currentVote === 'reward_changed'
              ? 'bg-brand-tint text-brand border-brand'
              : 'bg-page text-soft border-line hover:bg-panel'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5 text-brand" />
          <span>Terms changed</span>
          {changedCount > 0 && <span className=" text-xs opacity-75">({changedCount})</span>}
        </button>
      </div>

      {reportModalOpen && (
        <ReportModal
          referral={referral}
          onClose={() => setReportModalOpen(false)}
        />
      )}
    </div>
  );
};
