import React from 'react';
import { ShieldCheck, Check, X } from 'lucide-react';
import { useData } from '../context/DataContext';

export const AdminPage: React.FC = () => {
  const { pendingSubmissions, reports, approveSubmission, rejectSubmission, resolveReport } = useData();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      
      <div>
        <h1 className="text-2xl sm:text-4xl font-bold text-ink font-heading">
          Moderation Queue
        </h1>
        <p className="text-sm sm:text-sm text-muted mt-1">
          Review community submissions and triage user reports.
        </p>
      </div>

      {/* Pending Submissions */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-ink">
          Pending Submissions ({pendingSubmissions.length})
        </h2>

        {pendingSubmissions.length > 0 ? (
          pendingSubmissions.map((sub) => (
            <div key={sub.id} className="p-4 bg-page border border-line rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-ink text-sm">{sub.name}</h3>
                  <div className="text-sm text-muted font-mono">
                    /{sub.slug} • {sub.category.join(', ')}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => rejectSubmission(sub.id)}
                    className="px-2.5 py-1 text-sm text-soft hover:bg-panel rounded border border-line"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => approveSubmission(sub.id)}
                    className="btn btn-primary px-3 py-1 text-sm"
                  >
                    Approve & Index
                  </button>
                </div>
              </div>

              <div className="p-2.5 bg-panel rounded text-sm text-soft space-y-1">
                <div><strong>Reward:</strong> {sub.reward.referred_user}</div>
                <div><strong>URL:</strong> <span className="font-mono text-muted">{sub.destination_url}</span></div>
                <div><strong>By:</strong> @{sub.submitted_by.username}</div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-6 bg-page border border-line rounded-xl text-center text-sm text-muted">
            No pending submissions in queue.
          </div>
        )}
      </div>

      {/* Issue Reports */}
      <div className="space-y-4 pt-4 border-t border-line">
        <h2 className="text-base font-bold text-ink">
          Community Reports ({reports.length})
        </h2>

        {reports.map((report) => (
          <div key={report.id} className="p-4 bg-page border border-line rounded-xl flex items-center justify-between gap-4">
            <div className="space-y-1 text-sm">
              <div className="font-semibold text-ink">
                {report.referralName} — <span className="text-brand  font-mono">{report.reason}</span>
              </div>
              <p className="text-soft">{report.details}</p>
              <div className="text-muted font-mono text-xs">
                by {report.reportedBy}
              </div>
            </div>

            {report.status !== 'resolved' && (
              <button
                onClick={() => resolveReport(report.id)}
                className="btn btn-secondary px-3 py-1 text-sm shrink-0"
              >
                Resolve
              </button>
            )}
          </div>
        ))}
      </div>

    </div>
  );
};
