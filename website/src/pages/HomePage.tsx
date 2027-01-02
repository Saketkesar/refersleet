import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useData } from '../context/DataContext';
import { ProgramList } from '../components/common/ProgramList';
import { PAYOUT_LIST } from '../lib/payouts';

export const HomePage: React.FC = () => {
  const { referrals, categories } = useData();
  const [query, setQuery] = useState('');
  const [payout, setPayout] = useState('');
  const active = referrals.filter((r) => r.status === 'active');
  const q = query.trim().toLowerCase();

  const shown = active.filter((r) => {
    if (payout && !r.payout_methods?.includes(payout as never)) return false;
    if (!q) return true;
    return [r.name, r.reward.description, r.reward.referred_user, r.code, ...(r.tags || []), ...(r.alternative_codes?.map((c) => c.code) || [])]
      .some((v) => v?.toLowerCase().includes(q));
  });

  const filters = [{ id: '', short: 'All' }, ...PAYOUT_LIST.filter((p) => active.some((r) => r.payout_methods?.includes(p.id)))];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6">
      <section className="pt-8 sm:pt-12 pb-7">
        <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.05] max-w-2xl">Referral codes, and exactly what you get for using them</h1>
        <p className="mt-4 text-lg text-soft max-w-2xl">
          {active.length} programs with the reward, the code and the date it was last checked. Some links reward the person who shared them.{' '}
          <Link to="/disclosure/" className="underline hover:text-brand">How that works</Link>
        </p>
      </section>

      <section aria-labelledby="programs">
        <h2 id="programs" className="sr-only">Referral programs</h2>
        <div className="flex flex-col gap-3 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-2 overflow-x-auto sm:flex-wrap -mx-4 px-4 sm:mx-0 sm:px-0" role="group" aria-label="Filter by how you get paid">
            {filters.map((f) => (
              <button key={f.id} type="button" aria-pressed={payout === f.id} onClick={() => setPayout(f.id)}
                className={`shrink-0 min-h-9 px-3 rounded-full text-sm font-semibold border cursor-pointer ${payout === f.id ? 'bg-ink text-page border-ink' : 'border-line text-soft hover:border-ink'}`}>
                {f.short}
              </button>
            ))}
          </div>
          <label className="relative block lg:w-64">
            <span className="sr-only">Search programs or codes</span>
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search programs or codes" className="field w-full min-h-10 pl-9 pr-3 text-sm" />
          </label>
        </div>
        <ProgramList referrals={shown} />
      </section>

      <section className="mt-16 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">Using a referral code</h2>
          <ol className="mt-3 list-decimal pl-5 space-y-2 text-soft">
            <li>Read what you get and any minimum cashout on the program’s page.</li>
            <li>Copy the code, then open the signup link.</li>
            <li>Enter the code during signup. Many apps will not accept it later.</li>
            <li>Confirm the current terms on the official site, since rewards change.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Browse the directory</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-soft">
            {categories.map((c) => <li key={c.id}><Link className="underline hover:text-brand" to={`/category/${c.slug}/`}>{c.name} referrals</Link></li>)}
            {PAYOUT_LIST.map((p) => <li key={p.id}><Link className="underline hover:text-brand" to={`/payout/${p.id}/`}>{p.short} rewards</Link></li>)}
          </ul>
        </div>
      </section>
    </div>
  );
};
