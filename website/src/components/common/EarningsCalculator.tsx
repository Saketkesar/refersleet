import React, { useState } from 'react';
import { Calculator } from 'lucide-react';

const RATE_PER_HOUR = 100; // ₹100 / hour
const MIN_CASHOUT = 300;   // ₹300 minimum payout
const WEEKS_PER_MONTH = 4.33;

export const EarningsCalculator: React.FC = () => {
  const [hoursPerWeek, setHoursPerWeek] = useState(5);

  const weeklyEarnings = hoursPerWeek * RATE_PER_HOUR;
  const monthlyEarnings = Math.round(weeklyEarnings * WEEKS_PER_MONTH);
  const weeksToCashout = Math.max(1, Math.ceil(MIN_CASHOUT / weeklyEarnings));

  return (
    <div className="p-5 bg-page border border-line rounded-xl space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-brand-tint border border-line flex items-center justify-center text-brand">
          <Calculator className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-ink">
            Kuro Earnings Calculator
          </h3>
          <p className="text-sm text-muted">
            Estimate monthly earnings at ₹{RATE_PER_HOUR}/hr and time to reach ₹{MIN_CASHOUT} cashout.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <label htmlFor="kuro-hours" className="font-medium text-soft">
            Recording hours per week
          </label>
          <span className=" font-bold text-brand">
            {hoursPerWeek} hr{hoursPerWeek === 1 ? '' : 's'} / week
          </span>
        </div>
        <input
          id="kuro-hours"
          type="range"
          min={1}
          max={40}
          value={hoursPerWeek}
          onChange={(e) => setHoursPerWeek(Number(e.target.value))}
          className="w-full accent-orange-600 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-muted">
          <span>1 hr</span>
          <span>20 hrs</span>
          <span>40 hrs</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="p-3 rounded-lg bg-panel border border-line">
          <div className="text-xs  text-muted">Weekly</div>
          <div className="text-lg font-bold text-ink">
            ₹{weeklyEarnings.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-brand-tint border border-line">
          <div className="text-xs  text-brand">Monthly est.</div>
          <div className="text-lg font-bold text-ink">
            ₹{monthlyEarnings.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-ok-tint border border-ok">
          <div className="text-xs  text-ok">₹300 cashout</div>
          <div className="text-lg font-bold text-ok">
            {weeksToCashout} wk{weeksToCashout === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      <p className="text-xs text-muted">
        Estimates assume approved screen-recording hours only and exclude the ₹100 welcome/referral bonus.
      </p>
    </div>
  );
};
