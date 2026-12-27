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
import { EarningsCalculator } from '../components/common/EarningsCalculator';
import { isVerified, verificationLabel } from '../utils/verification';
import { getCodePool, pickRandomCode } from '../lib/codes';
import { PAYOUT_META } from '../lib/payouts';
import type { AlternativeCode } from '../types';

export const ReferralDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { referrals, contributors } = useData();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedCodeValue, setCopiedCodeValue] = useState<string | null>(null);

  const referral = referrals.find(r => r.slug === slug || r.id === slug);

  const codePool = useMemo(() => (referral ? getCodePool(referral) : []), [referral]);
  const hasRotatingPool = codePool.length > 1;
  const [activeCodeEntry, setActiveCodeEntry] = useState<AlternativeCode | null>(null);

  useEffect(() => {
    setActiveCodeEntry(pickRandomCode(codePool));
    setCopiedCode(false);
    setCopiedCodeValue(null);
  }, [referral?.id, codePool.length]);

  const displayedCode = activeCodeEntry?.code || referral?.code || null;

  React.useEffect(() => {
    if (!referral) return;
    
    // Dynamic SEO 100 Title & Meta Tags
    const pageTitle = displayedCode
      ? `${referral.name} Referral Code (${displayedCode}) – Get ${referral.reward.referred_user} | Refersleet`
      : `${referral.name} Referral Program | Refersleet`;
    const metaDescription = `${verificationLabel(referral)}. ${referral.reward.description}`;
    const pageUrl = `https://saketkesar.github.io/refersleet/#/referrals/${referral.slug}`;
    const pageImage = referral.screenshots?.[0] || 'https://saketkesar.github.io/refersleet/logo.png';

    document.title = pageTitle;
    
    const setMetaTag = (attribute: string, key: string, content: string) => {
      let el = document.querySelector(`meta[${attribute}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attribute, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMetaTag('name', 'description', metaDescription);
    setMetaTag('name', 'keywords', `${referral.name.toLowerCase()} referral code, ${referral.name.toLowerCase()} invite link, ${referral.name.toLowerCase()} promo, ${referral.tags.join(', ')}, refersleet`);
    setMetaTag('property', 'og:title', pageTitle);
    setMetaTag('property', 'og:description', metaDescription);
    setMetaTag('property', 'og:url', pageUrl);
    setMetaTag('property', 'og:image', pageImage);
    setMetaTag('name', 'twitter:title', pageTitle);
    setMetaTag('name', 'twitter:description', metaDescription);
    setMetaTag('name', 'twitter:image', pageImage);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', pageUrl);
    }

    // Inject JSON-LD Rich Snippet for 100% SEO Score with AggregateRating
    const schemaScriptId = 'referral-jsonld';
    let scriptEl = document.getElementById(schemaScriptId) as HTMLScriptElement | null;
    if (!isVerified(referral) || !referral.verification.working_votes) {
      scriptEl?.remove();
      return;
    }
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = schemaScriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    const workingVotes = referral.verification.working_votes;
    const ratingValue = (referral.verification.confidence / 20).toFixed(1);

    scriptEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          'name': referral.name,
          'image': pageImage,
          'description': referral.description,
          'aggregateRating': {
            '@type': 'AggregateRating',
            'ratingValue': ratingValue,
            'bestRating': '5',
            'worstRating': '1',
            'ratingCount': workingVotes
          },
          'offers': {
            '@type': 'Offer',
            'price': '0',
            'priceCurrency': 'USD',
            'availability': 'https://schema.org/InStock',
            'priceValidUntil': '2027-12-31',
            'url': referral.redirect?.destination_url || referral.official_website,
            'description': referral.reward.referred_user
          }
        },
        {
          '@type': 'BreadcrumbList',
          'itemListElement': [
            {
              '@type': 'ListItem',
              'position': 1,
              'name': 'Home',
              'item': 'https://saketkesar.github.io/refersleet/'
            },
            {
              '@type': 'ListItem',
              'position': 2,
              'name': referral.category[0] || 'Directory',
              'item': `https://saketkesar.github.io/refersleet/#/explore`
            },
            {
              '@type': 'ListItem',
              'position': 3,
              'name': referral.name,
              'item': pageUrl
            }
          ]
        }
      ]
    });
  }, [referral]);

  if (!referral) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
        <h2 className="text-xl font-bold text-stone-900">Referral Not Found</h2>
        <p className="text-xs text-stone-500">The requested referral "{slug}" does not exist.</p>
        <Link to="/explore" className="notion-btn-white inline-block px-3 py-1.5 text-xs">
          Back to Directory
        </Link>
      </div>
    );
  }

  const getInitials = (name: string) => name.substring(0, 2).toUpperCase();
  const image = referral.screenshots?.[0];
  const targetUrl = referral.redirect?.destination_url || referral.official_website;
  const shareText = `${referral.name} referral on Refersleet. ${referral.reward.referred_user}`;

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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8 bg-white">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between text-xs text-stone-400 font-mono">
        <div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-stone-900 font-mono transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>refersleet / directory</span>
          </Link>
        </div>

        <button
          onClick={copyShareLink}
          className="text-stone-500 hover:text-stone-800 flex items-center gap-1 font-medium"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Copied' : 'Share'}</span>
        </button>
      </div>

      {/* Notion Page Header */}
      <div className="space-y-4">
        {image ? (
          <div className="w-14 h-14 rounded-xl bg-stone-50 border border-stone-200 p-2 flex items-center justify-center overflow-hidden">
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
          <div className="w-12 h-12 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-lg text-stone-800">
            {getInitials(referral.name)}
          </div>
        )}

        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">
            {referral.name}
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            {referral.reward.description}
          </p>
        </div>

        {/* Action CTA Bar & Social Sharing */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/r/${referral.redirect?.redirect_slug || referral.slug}`}
              className="notion-btn-orange px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs"
            >
              <span>Get {referral.name} Referral</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            {!hasRotatingPool && referral.code && (
              <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-lg px-3 py-1.5 shadow-2xs dark:bg-orange-950/30 dark:border-orange-900">
                <span className="text-[11px] text-stone-500 font-medium font-mono dark:text-stone-400">CODE:</span>
                <span className="font-mono text-xs font-bold text-orange-950 bg-white px-2 py-0.5 rounded border border-orange-200 select-all dark:bg-stone-900 dark:text-orange-200 dark:border-orange-800">
                  {referral.code}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(referral.code!);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="px-2 py-0.5 bg-white hover:bg-stone-50 border border-stone-200 rounded text-[11px] font-semibold text-stone-700 hover:text-stone-900 inline-flex items-center gap-1 cursor-pointer transition-colors dark:bg-stone-800 dark:border-stone-700 dark:text-stone-200"
                >
                  {copiedCode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-stone-500" />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            <a
              href={referral.official_website}
              target="_blank"
              rel="noopener noreferrer"
              className="notion-btn-white px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1"
            >
              <span>Official Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
            </a>
          </div>

          {/* Viral 1-Click Share Triggers */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[11px] text-stone-400 font-mono hidden sm:inline">Share:</span>
            
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} https://saketkesar.github.io/refersleet/#/referrals/${referral.slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-md text-[11px] font-medium transition-colors inline-flex items-center gap-1"
              title="Share on WhatsApp"
            >
              <span>WhatsApp</span>
            </a>

            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(`https://saketkesar.github.io/refersleet/#/referrals/${referral.slug}`)}&via=Saketkesar`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 rounded-md text-[11px] font-medium transition-colors inline-flex items-center gap-1"
              title="Share on X"
            >
              <span>Post on X</span>
            </a>

            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(`https://saketkesar.github.io/refersleet/#/referrals/${referral.slug}`)}&text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-md text-[11px] font-medium transition-colors inline-flex items-center gap-1"
              title="Share on Telegram"
            >
              <span>Telegram</span>
            </a>
          </div>
        </div>
      </div>

      {/* Random Single-Code Rotation (Fair Spotlight for Multi-Code Programs) */}
      {hasRotatingPool && activeCodeEntry && (
        <div className="p-5 bg-orange-50/70 border border-orange-200 rounded-xl space-y-3 dark:bg-orange-950/20 dark:border-orange-900/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-stone-900 text-xs dark:text-stone-100">Your Assigned Invite Code</span>
              <span className="text-[11px] font-mono text-orange-950 bg-orange-100 px-2 py-0.5 rounded font-semibold dark:bg-orange-900/50 dark:text-orange-200">
                Fair rotation · {codePool.length} active
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveCodeEntry(pickRandomCode(codePool, activeCodeEntry.code));
                setCopiedCodeValue(null);
              }}
              className="text-[11px] font-semibold text-orange-700 hover:text-orange-900 inline-flex items-center gap-1 cursor-pointer dark:text-orange-300 dark:hover:text-orange-100"
            >
              <Shuffle className="w-3 h-3" />
              <span>Try another code</span>
            </button>
          </div>

          <div className="p-4 bg-white border border-orange-200 rounded-lg shadow-2xs flex flex-wrap items-center justify-between gap-3 dark:bg-stone-900 dark:border-stone-700">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-lg tracking-wider text-orange-950 bg-orange-50 px-3 py-1 rounded-md border border-orange-200 select-all dark:bg-orange-950/40 dark:text-orange-200 dark:border-orange-800">
                  {activeCodeEntry.code}
                </span>
                <Link
                  to={`/contributors/${activeCodeEntry.submitted_by}`}
                  className="text-xs text-stone-500 hover:text-orange-600 font-mono dark:text-stone-400"
                >
                  by @{activeCodeEntry.submitted_by}
                </Link>
              </div>
              {activeCodeEntry.note && (
                <div className="text-xs text-stone-500 dark:text-stone-400">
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
              className="shrink-0 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {copiedCodeValue === activeCodeEntry.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCodeValue === activeCodeEntry.code ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>

          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            Only one random contributor code is shown per visit so every submitted code gets an equal spotlight.
          </p>
        </div>
      )}

      {/* Earnings Calculator for Hourly Programs (e.g. Kuro) */}
      {referral.slug === 'kuro' && <EarningsCalculator />}

      {/* Payout Methods */}
      {referral.payout_methods && referral.payout_methods.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono text-stone-400">Payouts:</span>
          {referral.payout_methods.map((method) => {
            const meta = PAYOUT_META[method];
            return (
              <Link
                key={method}
                to={`/payout/${method}`}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-stone-100 hover:bg-orange-50 text-stone-700 hover:text-orange-700 border border-stone-200 hover:border-orange-200 transition-colors dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700"
              >
                {meta ? meta.label : method}
              </Link>
            );
          })}
        </div>
      )}

      {/* Notion Document Properties Table */}
      <div className="p-4 bg-white rounded-xl border border-stone-200 space-y-2.5 text-xs">
        
        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-stone-100">
          <span className="text-stone-400 font-mono">Category</span>
          <span className="col-span-2 text-stone-800 font-medium capitalize">
            {referral.category.join(', ')}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-stone-100">
          <span className="text-stone-400 font-mono">Reward Model</span>
          <span className="col-span-2">
            <span className="notion-pill-orange text-[11px]">
              {getRewardTypeBadge(referral.reward.type)}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-stone-100">
          <span className="text-stone-400 font-mono">User Reward</span>
          <span className="col-span-2 text-orange-950 font-semibold">
            {referral.reward.referred_user}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-stone-100">
          <span className="text-stone-400 font-mono">Referrer Perk</span>
          <span className="col-span-2 text-stone-800 font-medium">
            {referral.reward.referrer}
          </span>
        </div>

        {referral.code && (
          <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-stone-100">
            <span className="text-stone-400 font-mono">Invite Code</span>
            <span className="col-span-2 font-mono text-xs font-bold text-orange-950">
              {referral.code}
            </span>
          </div>
        )}

        {/* Referral URL Direct Link */}
        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-stone-100">
          <span className="text-stone-400 font-mono">Referral Link</span>
          <span className="col-span-2 font-mono text-stone-700 truncate flex items-center gap-1.5">
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-600 hover:underline truncate"
            >
              {targetUrl}
            </a>
            <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" />
          </span>
        </div>

        {/* Contributor with Avatar */}
        <div className="grid grid-cols-3 gap-2 py-1.5 border-b border-stone-100">
          <span className="text-stone-400 font-mono">Submitted By</span>
          <div className="col-span-2 flex items-center gap-2">
            <img
              src={contributorAvatar}
              alt={contributorName}
              className="w-5 h-5 rounded-full object-cover border border-stone-200"
            />
            <Link
              to={`/contributors/${contributorUsername}`}
              className="text-stone-900 font-semibold hover:text-orange-600 flex items-center gap-1"
            >
              <span>{contributorName}</span>
              <span className="text-stone-400 font-mono font-normal text-[11px]">
                (@{contributorUsername})
              </span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 py-1">
          <span className="text-stone-400 font-mono">Verification</span>
          <span className={`col-span-2 font-semibold ${isVerified(referral) ? 'text-emerald-800' : 'text-stone-600'}`}>
            {verificationLabel(referral)}
          </span>
        </div>

      </div>

      {/* Structured Content: Overview, Eligibility, Steps */}
      <div className="space-y-6 text-sm text-stone-800 leading-relaxed">
        
        {/* Overview Callout */}
        <div className="notion-callout space-y-1">
          <div className="font-semibold text-orange-950 text-xs uppercase font-mono tracking-wider">
            Reward Summary
          </div>
          <div className="text-xs text-stone-700">
            {referral.reward.description}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <h3 className="text-base font-bold text-stone-900">About the Program</h3>
          <p className="text-xs sm:text-sm text-stone-700 whitespace-pre-line leading-relaxed">
            {referral.description}
          </p>
        </div>

        {/* Eligibility */}
        <div className="space-y-2">
          <h3 className="text-base font-bold text-stone-900">Eligibility Criteria</h3>
          <ul className="space-y-1.5 text-xs sm:text-sm text-stone-700">
            {referral.eligibility?.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-stone-400 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Claiming Steps */}
        <div className="space-y-2">
          <h3 className="text-base font-bold text-stone-900">How to Claim</h3>
          <ol className="space-y-2 text-xs sm:text-sm text-stone-700">
            {referral.requirements?.map((req, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-orange-800 bg-orange-50 w-5 h-5 rounded flex items-center justify-center shrink-0 border border-orange-200">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{req}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Visual Proof & Screenshots */}
        {referral.screenshots && referral.screenshots.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
              <span>Program images</span>
              <span className="text-xs font-normal text-stone-400">({referral.screenshots.length})</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {referral.screenshots.map((imgUrl, idx) => (
                <div key={idx} className="border border-stone-200 rounded-xl overflow-hidden shadow-xs bg-stone-50 group">
                  <a href={imgUrl} target="_blank" rel="noopener noreferrer" className="block relative">
                    <img
                      src={imgUrl}
                      alt={`${referral.name} image ${idx + 1}`}
                      className="w-full h-auto object-cover max-h-80 hover:opacity-95 transition-opacity"
                    />
                    <div className="absolute bottom-2 right-2 bg-stone-900/80 backdrop-blur-xs text-white text-[11px] px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 font-mono">
                      <span>View Full Image</span>
                      <ExternalLink className="w-3 h-3" />
                    </div>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Terms Link */}
        <div className="pt-2 text-xs text-stone-500">
          <a
            href={referral.terms_url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-stone-800 underline inline-flex items-center gap-1"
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
