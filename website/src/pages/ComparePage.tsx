import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Scale } from 'lucide-react';

interface ComparisonRow {
  label: string;
  left: string;
  right: string;
}

interface Comparison {
  pair: string;
  title: string;
  summary: string;
  leftName: string;
  leftSlug: string;
  rightName: string;
  rightSlug: string;
  rows: ComparisonRow[];
  verdict: string;
}

const COMPARISONS: Comparison[] = [
  {
    pair: 'kuro-vs-chatwait',
    title: 'Kuro vs Chatwait: Which Pays Better?',
    summary: 'Side-by-side breakdown of payout model, minimum cashout, device requirements, and country availability.',
    leftName: 'Kuro',
    leftSlug: 'kuro',
    rightName: 'Chatwait',
    rightSlug: 'chatwait',
    rows: [
      { label: 'Payout Model', left: '₹100/hr active screen recording + ₹100 bonus', right: '50% lifetime ad revenue share' },
      { label: 'Minimum Cashout', left: '₹300', right: 'Varies by payout method' },
      { label: 'Payout Type', left: 'UPI / Cash', right: 'Cash / PayPal' },
      { label: 'Device', left: 'Desktop / Laptop', right: 'Browser (while AI thinks)' },
      { label: 'Country', left: 'India & supported regions', right: 'Global' },
      { label: 'Effort Level', left: 'Active recorded work sessions', right: 'Passive while using AI tools' },
    ],
    verdict: 'Pick Kuro for predictable hourly payouts in India once you hit ₹300. Pick Chatwait for zero-effort passive revenue share while waiting on AI responses globally. You can safely run both.',
  },
];

export const ComparePage: React.FC = () => {
  const { pair } = useParams<{ pair?: string }>();
  const active = pair ? COMPARISONS.find((c) => c.pair === pair) : COMPARISONS[0];

  if (!active) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link
        to="/explore/"
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>refersleet / compare</span>
      </Link>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-sm text-brand">
          <Scale className="w-3.5 h-3.5" />
          <span>Head-to-Head Comparison</span>
        </div>
        <h1 className="text-3xl font-bold text-ink">
          {active.title}
        </h1>
        <p className="text-sm text-soft">
          {active.summary}
        </p>
      </div>

      <div className="overflow-x-auto bg-page border border-line rounded-xl">
        <table className="notion-table">
          <thead>
            <tr>
              <th>Feature</th>
              <th>{active.leftName}</th>
              <th>{active.rightName}</th>
            </tr>
          </thead>
          <tbody>
            {active.rows.map((row) => (
              <tr key={row.label}>
                <td className="font-semibold text-soft">{row.label}</td>
                <td>{row.left}</td>
                <td>{row.right}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-panel rounded-lg p-4">
        <div className="text-sm font-bold text-ink mb-1">Verdict</div>
        <p className="text-sm text-soft">{active.verdict}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to={`/referrals/${active.leftSlug}/`}
          className="btn btn-primary px-4 py-2 text-sm inline-flex items-center gap-1.5"
        >
          <span>Open {active.leftName}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          to={`/referrals/${active.rightSlug}/`}
          className="btn btn-secondary px-4 py-2 text-sm inline-flex items-center gap-1.5"
        >
          <span>Open {active.rightName}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
