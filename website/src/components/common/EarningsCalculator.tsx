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
    <div className="p-5 bg-white border border-stone-200 rounded-xl space-y-4 dark:bg-stone-900 dark:border-stone-800">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 dark:bg-orange-950/40 dark:border-orange-900 dark:text-orange-400">
          <Calculator className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
            Kuro Earnings Calculator
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Estimate monthly earnings at ₹{RATE_PER_HOUR}/hr and time to reach ₹{MIN_CASHOUT} cashout.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="kuro-hours" className="font-medium text-stone-700 dark:text-stone-300">
            Recording hours per week
          </label>
          <span className="font-mono font-bold text-orange-600 dark:text-orange-400">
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
        <div className="flex justify-between text-[10px] font-mono text-stone-400">
          <span>1 hr</span>
          <span>20 hrs</span>
          <span>40 hrs</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 dark:bg-stone-800/60 dark:border-stone-700">
          <div className="text-[10px] font-mono uppercase text-stone-500 dark:text-stone-400">Weekly</div>
          <div className="text-lg font-bold font-mono text-stone-900 dark:text-stone-100">
            ₹{weeklyEarnings.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-orange-50 border border-orange-200 dark:bg-orange-950/30 dark:border-orange-900">
          <div className="text-[10px] font-mono uppercase text-orange-700 dark:text-orange-300">Monthly est.</div>
          <div className="text-lg font-bold font-mono text-orange-900 dark:text-orange-200">
            ₹{monthlyEarnings.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900">
          <div className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-300">₹300 cashout</div>
          <div className="text-lg font-bold font-mono text-emerald-900 dark:text-emerald-200">
            {weeksToCashout} wk{weeksToCashout === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      <p className="text-[11px] text-stone-400 dark:text-stone-500">
        Estimates assume approved screen-recording hours only and exclude the ₹100 welcome/referral bonus.
      </p>
    </div>
  );
};
