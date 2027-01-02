import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Medal, Award, ArrowLeft } from 'lucide-react';
import { useData } from '../context/DataContext';

export const LeaderboardPage: React.FC = () => {
  const { contributors } = useData();
  const rankedContributors = [...contributors].sort((a, b) => b.reputation - a.reputation);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      
      <div>
        <h1 className="text-2xl sm:text-4xl font-bold text-ink font-heading">
          Contributor Leaderboard
        </h1>
        <p className="text-sm sm:text-sm text-muted mt-1">
          Public recognition for community members submitting and verifying referral programs.
        </p>
      </div>

      {/* Database Table */}
      <div className="bg-page border border-line rounded-xl overflow-hidden ">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-panel text-muted font-medium border-b border-line">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Contributor</th>
                <th className="px-4 py-3">Reputation</th>
                <th className="px-4 py-3">Approved</th>
                <th className="px-4 py-3">Verifications</th>
                <th className="px-4 py-3 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rankedContributors.map((c, i) => (
                <tr key={c.username} className="hover:bg-panel transition-colors">
                  <td className="px-4 py-3 font-semibold text-soft">
                    #{i + 1}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <img src={c.avatar} alt={c.display_name} className="w-6 h-6 rounded-full object-cover" />
                      <div>
                        <div className="font-semibold text-ink">{c.display_name}</div>
                        <div className="text-xs text-muted">@{c.username}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-brand">
                    {c.reputation} pts
                  </td>
                  <td className="px-4 py-3 text-soft">
                    {c.approved_submissions}
                  </td>
                  <td className="px-4 py-3 text-soft">
                    {c.verified_submissions}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/contributors/${c.username}/`}
                      className="text-brand hover:text-brand font-medium"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
