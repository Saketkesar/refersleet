import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Referral } from '../../types';
import { getCodePool, pickRandomCode } from '../../lib/codes';
import { isVerified, verificationLabel } from '../../utils/verification';
import { CodeCoupon } from './CodeCoupon';
import { Logo } from './Logo';

const ProgramRow: React.FC<{ referral: Referral }> = ({ referral }) => {
  const [code, setCode] = useState(referral.code);

  // Fair rotation: programs with several contributor codes show a random one per visit.
  useEffect(() => {
    setCode(pickRandomCode(getCodePool(referral))?.code ?? referral.code);
  }, [referral]);

  const go = `/r/${referral.redirect?.redirect_slug || referral.slug}/`;

  return (
    <li className="grid gap-x-6 gap-y-3 py-5 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_13rem] md:items-center">
      <div className="flex items-center gap-3">
        <Logo name={referral.name} src={referral.screenshots?.[0]} />
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-tight">
            <Link to={`/referrals/${referral.slug}/`} className="hover:text-brand">{referral.name}</Link>
          </h3>
          <p className={`text-xs ${isVerified(referral) ? 'text-ok' : 'text-muted'}`}>{verificationLabel(referral)}</p>
        </div>
      </div>
      <div className="min-w-0">
        <p className="font-semibold leading-snug">{referral.reward.referred_user}</p>
        <p className="text-sm text-muted line-clamp-2 mt-0.5">{referral.reward.description}</p>
      </div>
      <div className="flex md:flex-col items-stretch gap-2 px-1.5">
        {code && <CodeCoupon code={code} name={referral.name} className="flex-1" />}
        <Link to={go} rel="nofollow" className="btn btn-secondary flex-1">Open signup link</Link>
      </div>
    </li>
  );
};

export const ProgramList: React.FC<{ referrals: Referral[] }> = ({ referrals }) =>
  referrals.length ? (
    <ul className="divide-y divide-line border-y border-line">
      {referrals.map((r) => <ProgramRow key={r.id} referral={r} />)}
    </ul>
  ) : (
    <p className="border-y border-line py-10 text-muted">
      No programs match. Clear the filter, or <Link to="/submit/" className="text-brand underline">add one</Link>.
    </p>
  );
