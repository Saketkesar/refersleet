import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ArrowUpRight, 
  ExternalLink, 
  FileText,
  Share2,
  Check,
  Copy,
  Shuffle
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { VerificationVoting } from '../components/common/VerificationVoting';
import { CommentsSection } from '../components/common/CommentsSection';
import { CodeCoupon } from '../components/common/CodeCoupon';
import { EarningsCalculator } from '../components/common/EarningsCalculator';
import { isVerified, verificationLabel } from '../utils/verification';
import { getCodePool, pickRandomCode } from '../lib/codes';
import { PAYOUT_META } from '../lib/payouts';
import type { AlternativeCode } from '../types';

export const ReferralDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { referrals, contributors } = useData();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCodeValue, setCopiedCodeValue] = useState<string | null>(null);

  const referral = referrals.find(r => r.slug === slug || r.id === slug);

  const codePool = useMemo(() => (referral ? getCodePool(referral) : []), [referral]);
  const hasRotatingPool = codePool.length > 1;
  const [activeCodeEntry, setActiveCodeEntry] = useState<AlternativeCode | null>(null);

  useEffect(() => {
    setActiveCodeEntry(pickRandomCode(codePool));
    setCopiedCodeValue(null);
  }, [referral?.id, codePool.length]);

  const displayedCode = activeCodeEntry?.code || referral?.code || null;

  if (!referral) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
        <h2 className="text-xl font-bold text-ink">Referral Not Found</h2>
        <p className="text-sm text-muted">The requested referral "{slug}" does not exist.</p>
        <Link to="/explore/" className="btn btn-secondary inline-block px-3 py-1.5 text-sm">
          Back to Directory
        </Link>
      </div>
    );
  }

  const getInitials = (name: string) => name.substring(0, 2).toUpperCase();
  const image = referral.screenshots?.[0];
  const targetUrl = referral.redirect?.destination_url || referral.official_website;

  const contributor = contributors.find(
    c => c.username.toLowerCase() === referral.submitted_by?.username?.toLowerCase()
  );
  const contributorAvatar = contributor?.avatar || referral.submitted_by?.avatar || 'https://avatars.githubusercontent.com/u/93246904?v=4';
  const contributorName = contributor?.display_name || referral.submitted_by?.display_name || 'Saket Kesar';
  const contributorUsername = contributor?.username || referral.submitted_by?.username || 'saketkesar';

  const copyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const getRewardTypeBadge = (type?: string) => {
    switch (type) {
      case 'sale_reward_cps': return 'Sale Reward (CPS)';
      case 'lead_reward_cpl': return 'Lead Reward (CPL)';
      case 'click_reward_cpc': return 'Click Reward (CPC)';
      case 'dual_sided': return 'Dual-Sided Incentive';
      default: return type || 'Incentive';
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8 bg-page">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between text-sm text-muted">
        <div>
          <Link
            to="/explore/"
            className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All programs</span>
          </Link>
        </div>

        <button
          onClick={copyShareLink}
          className="text-muted hover:text-ink flex items-center gap-1 font-medium"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-ok" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Copied' : 'Share'}</span>
        </button>
      </div>

      {/* Page Header */}
      <div className="space-y-4">
        {image ? (
          <div className="w-14 h-14 rounded-xl bg-panel border border-line p-2 flex items-center justify-center overflow-hidden">
            <img
              src={image}
              alt={referral.name}
              className="w-full h-full object-contain"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
        ) : (
          <div className="w-12 h-12 rounded-xl bg-panel border border-line flex items-center justify-center font-bold text-lg text-ink">
            {getInitials(referral.name)}
          </div>
        )}

        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
            {referral.name} referral {referral.code ? 'code' : 'link'}
          </h1>
          <p className="text-sm text-soft leading-relaxed">
            {referral.reward.description}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/r/${referral.redirect?.redirect_slug || referral.slug}`}
              className="btn btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5 "
            >
              <span>Get {referral.name} Referral</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            {!hasRotatingPool && referral.code && <CodeCoupon code={referral.code} name={referral.name} className="mx-1.5" />}

            <a
              href={referral.official_website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-1"
            >
              <span>Official Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-muted" />
            </a>
          </div>
        </div>
      </div>

      {/* Random Single-Code Rotation (Fair Spotlight for Multi-Code Programs) */}
      {hasRotatingPool && activeCodeEntry && (
        <div className="p-5 bg-brand-tint border border-line rounded-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-ink text-sm">Your Assigned Invite Code</span>
              <span className="text-xs text-ink bg-brand-tint px-2 py-0.5 rounded font-semibold">
                Fair rotation · {codePool.length} active
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveCodeEntry(pickRandomCode(codePool, activeCodeEntry.code));
                setCopiedCodeValue(null);
              }}
              className="text-xs font-semibold text-brand hover:text-ink inline-flex items-center gap-1 cursor-pointer"
            >
              <Shuffle className="w-3 h-3" />
              <span>Try another code</span>
            </button>
          </div>

          <div className="p-4 bg-page border border-line rounded-lg  flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className=" font-bold text-lg  text-ink bg-brand-tint px-3 py-1 rounded-md border border-line select-all">
                  {activeCodeEntry.code}
                </span>
                <Link
                  to={`/contributors/${activeCodeEntry.submitted_by}/`}
                  className="text-sm text-muted hover:text-brand"
                >
                  by @{activeCodeEntry.submitted_by}
                </Link>
              </div>
              {activeCodeEntry.note && (
                <div className="text-sm text-muted">
                  {activeCodeEntry.note}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(activeCodeEntry.code);
                setCopiedCodeValue(activeCodeEntry.code);
                setTimeout(() => setCopiedCodeValue(null), 2000);
              }}
              className="shrink-0 px-4 py-2 bg-brand hover:bg-brand text-white rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {copiedCodeValue === activeCodeEntry.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCodeValue === activeCodeEntry.code ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>

          <p className="text-xs text-muted">
            Only one random contributor code is shown per visit so every submitted code gets an equal spotlight.
          </p>
        </div>
      )}

      {/* Earnings Calculator for Hourly Programs (e.g. Kuro) */}
      {referral.slug === 'kuro' && <EarningsCalculator />}

      {/* Payout Methods */}
      {referral.payout_methods && referral.payout_methods.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted">Payouts:</span>
          {referral.payout_methods.map((method) => {
            const meta = PAYOUT_META[method];
            return (
              <Link
                key={method}
                to={`/payout/${method}/`}
                className="px-2.5 py-1 rounded-md text-xs font-semibold bg-panel hover:bg-brand-tint text-soft hover:text-brand border border-line hover:border-line transition-colors"
              >
                {meta ? meta.label : method}
              </Link>
            );
          })}
        </div>
      )}

      {/* Document Properties Table */}
      <div className="p-4 bg-page rounded-xl border border-line space-y-2.5 text-sm">
        
        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-line">
          <span className="text-muted">Category</span>
          <span className="col-span-2 text-ink font-medium capitalize">
            {referral.category.join(', ')}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-line">
          <span className="text-muted">Reward type</span>
          <span className="col-span-2">
            <span className="tag text-xs">
              {getRewardTypeBadge(referral.reward.type)}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-line">
          <span className="text-muted">You get</span>
          <span className="col-span-2 text-ink font-semibold">
            {referral.reward.referred_user}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-line">
          <span className="text-muted">The sharer gets</span>
          <span className="col-span-2 text-ink font-medium">
            {referral.reward.referrer}
          </span>
        </div>

        {referral.code && (
          <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-line">
            <span className="text-muted">Invite Code</span>
            <span className="col-span-2 text-sm font-bold text-ink">
              {referral.code}
            </span>
          </div>
        )}

        {/* Referral URL Direct Link */}
        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-line">
          <span className="text-muted">Referral Link</span>
          <span className="col-span-2 text-soft truncate flex items-center gap-1.5">
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand hover:underline truncate"
            >
              {targetUrl}
            </a>
            <ExternalLink className="w-3 h-3 text-muted shrink-0" />
          </span>
        </div>

        {/* Contributor with Avatar */}
        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-line">
          <span className="text-muted">Submitted By</span>
          <div className="col-span-2 flex items-center gap-2">
            <img
              src={contributorAvatar}
              alt={contributorName}
              className="w-5 h-5 rounded-full object-cover border border-line"
            />
            <Link
              to={`/contributors/${contributorUsername}/`}
              className="text-ink font-semibold hover:text-brand flex items-center gap-1"
            >
              <span>{contributorName}</span>
              <span className="text-muted font-normal text-xs">
                (@{contributorUsername})
              </span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 py-1">
          <span className="text-muted">Verification</span>
          <span className={`col-span-2 font-semibold ${isVerified(referral) ? 'text-ok' : 'text-soft'}`}>
            {verificationLabel(referral)}
          </span>
        </div>

      </div>

      {/* Structured Content: Overview, Eligibility, Steps */}
      <div className="space-y-6 text-sm text-ink leading-relaxed">
        
        {/* Description */}
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-ink">About the Program</h2>
          <p className="text-sm sm:text-sm text-soft whitespace-pre-line leading-relaxed">
            {referral.description}
          </p>
        </div>

        {/* Eligibility */}
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-ink">Eligibility Criteria</h2>
          <ul className="space-y-1.5 text-sm sm:text-sm text-soft">
            {referral.eligibility?.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-line mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Claiming Steps */}
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-ink">How to Claim</h2>
          <ol className="space-y-2 text-sm sm:text-sm text-soft">
            {referral.requirements?.map((req, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className=" text-sm font-semibold text-brand bg-brand-tint w-5 h-5 rounded flex items-center justify-center shrink-0 border border-line">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{req}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Terms Link */}
        <div className="pt-2 text-sm text-muted">
          <a
            href={referral.terms_url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink underline inline-flex items-center gap-1"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Read official program terms on {new URL(referral.official_website).hostname}</span>
          </a>
        </div>
      </div>

      {/* Community Verification Voting Box */}
      <VerificationVoting referral={referral} />
      <CommentsSection slug={referral.slug} />

    </div>
  );
};
