import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useData } from '../context/DataContext';
import { ProgramList } from '../components/common/ProgramList';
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link
        to="/explore/"
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>All programs</span>
      </Link>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-ink">
          {meta ? `${meta.label} Referral Programs` : 'Browse by Payout Type'}
        </h1>
        <p className="text-sm text-soft">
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
              to={`/payout/${item.id}/`}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                active
                  ? 'bg-brand text-white border-brand'
                  : 'bg-page text-soft border-line hover:border-line'
              }`}
            >
              {item.short} <span className="opacity-75">({count})</span>
            </Link>
          );
        })}
      </div>

      {matching.length === 0 ? (
        <div className="p-10 text-center bg-panel border border-line rounded-xl text-sm text-muted">
          No programs tagged with this payout type yet.
        </div>
      ) : (
        <ProgramList referrals={matching} />
      )}
    </div>
  );
};
