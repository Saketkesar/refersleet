import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useData } from '../context/DataContext';
import { ReferralCard } from '../components/common/ReferralCard';
import { PAYOUT_LIST, PAYOUT_META } from '../lib/payouts';
import type { PayoutMethod } from '../types';

export const PayoutPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const { referrals } = useData();

  const key = (type || 'upi').toLowerCase() as PayoutMethod;
  const meta = PAYOUT_META[key];

  const matching = referrals.filter(
    (r) => Array.isArray(r.payout_methods) && r.payout_methods.includes(key)
  );

  useEffect(() => {
    document.title = meta
      ? `${meta.label} Referral Programs | Refersleet`
      : 'Payout Types | Refersleet';
  }, [meta]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-stone-900 font-mono"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>refersleet / payouts</span>
      </Link>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-stone-900 dark:text-stone-100">
          {meta ? `${meta.label} Referral Programs` : 'Browse by Payout Type'}
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          {meta ? meta.description : 'Filter verified programs by how you actually get paid.'}
        </p>
      </div>

      {/* Payout filter pills */}
      <div className="flex flex-wrap gap-2">
        {PAYOUT_LIST.map((item) => {
          const active = item.id === key;
          const count = referrals.filter((r) => r.payout_methods?.includes(item.id)).length;
          return (
            <Link
              key={item.id}
              to={`/payout/${item.id}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-orange-600 text-white border-orange-600'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-orange-300 dark:bg-stone-900 dark:text-stone-200 dark:border-stone-700'
              }`}
            >
              {item.short} <span className="opacity-75 font-mono">({count})</span>
            </Link>
          );
        })}
      </div>

      {matching.length === 0 ? (
        <div className="p-10 text-center bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-500 dark:bg-stone-900 dark:border-stone-800 dark:text-stone-400">
          No programs tagged with this payout type yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {matching.map((r) => (
            <ReferralCard key={r.id} referral={r} />
          ))}
        </div>
      )}
    </div>
  );
};
