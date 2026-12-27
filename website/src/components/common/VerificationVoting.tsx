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
  const workingCount = summary ? summary.working : referral.verification.working_votes;
  const notWorkingCount = summary ? summary.not_working : referral.verification.not_working_votes;
  const changedCount = summary ? summary.reward_changed : referral.verification.reward_changed_votes;

  return (
    <div className="p-5 bg-white border border-stone-200 rounded-xl space-y-4 dark:bg-stone-900 dark:border-stone-800">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3 dark:border-stone-800">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              Community Verification
            </h3>
            {workedAgo && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
                <Clock className="w-3 h-3" />
                {workedAgo}
              </span>
            )}
          </div>
          <p className="text-xs text-stone-500 mt-0.5 dark:text-stone-400">
            Tested this recently? Help keep this program status accurate.
          </p>
        </div>

        <button
          onClick={() => setReportModalOpen(true)}
          className="text-xs text-stone-400 hover:text-stone-700 flex items-center gap-1 dark:hover:text-stone-200"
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
          className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors flex items-center gap-1.5 disabled:opacity-60 ${
            currentVote === 'working'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700'
          }`}
        >
          <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
          <span>{currentVote === 'working' ? 'It works' : 'It works'}</span>
          {workingCount > 0 && <span className="font-mono text-[11px] opacity-75">({workingCount})</span>}
        </button>

        <button
          disabled={submitting}
          onClick={() => handleVote('not_working')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors flex items-center gap-1.5 disabled:opacity-60 ${
            currentVote === 'not_working'
              ? 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700'
          }`}
        >
          <ThumbsDown className="w-3.5 h-3.5 text-rose-600" />
          <span>Not working</span>
          {notWorkingCount > 0 && <span className="font-mono text-[11px] opacity-75">({notWorkingCount})</span>}
        </button>

        <button
          disabled={submitting}
          onClick={() => handleVote('reward_changed')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors flex items-center gap-1.5 disabled:opacity-60 ${
            currentVote === 'reward_changed'
              ? 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5 text-amber-600" />
          <span>Terms changed</span>
          {changedCount > 0 && <span className="font-mono text-[11px] opacity-75">({changedCount})</span>}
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
