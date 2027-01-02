import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { useData } from '../context/DataContext';

export const RedirectSimulatorPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { referrals } = useData();

  const referral = referrals.find(
    r => r.redirect?.redirect_slug === slug || r.slug === slug || r.id === slug
  );

  const targetUrl = referral?.redirect?.destination_url || referral?.official_website || 'https://saketkesar.github.io/refersleet/';

  let destinationHost = 'partner.com';
  try {
    destinationHost = new URL(targetUrl).hostname;
  } catch (e) {}

  if (!referral) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-3">
        <h2 className="text-xl font-bold text-ink">Invalid Link</h2>
        <p className="text-sm text-muted">The requested redirect slug does not exist.</p>
        <Link to="/explore/" className="btn btn-secondary inline-block px-3 py-1.5 text-sm">
          Browse Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-6">
      
      <div className="p-8 bg-page border border-line rounded-2xl  space-y-5">
        
        <div className="w-12 h-12 rounded-xl bg-brand-tint text-brand flex items-center justify-center mx-auto text-base font-bold">
          {referral.name.substring(0, 2).toUpperCase()}
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-bold text-ink">
            Continuing to {referral.name}
          </h1>
          <p className="text-sm text-muted">
            Redirecting to official partner domain: <strong className="text-ink">{destinationHost}</strong>
          </p>
        </div>

        {/* Reward Callout */}
        <div className="bg-panel rounded-lg p-4 text-left space-y-1">
          <div className="text-xs font-bold text-ink ">
            Active Promo
          </div>
          <div className="text-sm font-semibold text-ink">
            {referral.reward.referred_user}
          </div>
          <div className="text-sm text-soft">
            {referral.reward.description}
          </div>
        </div>

        <div className="pt-2">
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary w-full py-2.5 px-4 text-sm font-semibold inline-flex items-center justify-center gap-1.5 "
          >
            <span>Proceed to {referral.name}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="text-xs text-muted pt-2">
          <Link to={`/referrals/${referral.slug}/`} className="hover:text-soft underline">
            Back to terms and instructions
          </Link>
        </div>

      </div>

    </div>
  );
};
