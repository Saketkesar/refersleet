import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Github, Globe, ExternalLink } from 'lucide-react';
import { useData } from '../context/DataContext';
import { ProgramList } from '../components/common/ProgramList';

export const ContributorDetailPage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { contributors, referrals } = useData();

  const contributor = contributors.find(
    c => c.username.toLowerCase() === username?.toLowerCase()
  );

  if (!contributor) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
        <h2 className="text-xl font-bold text-ink">Contributor Not Found</h2>
        <Link to="/explore/" className="btn btn-secondary inline-block px-3 py-1.5 text-sm">
          Back to Directory
        </Link>
      </div>
    );
  }

  const userSubmissions = referrals.filter(
    r => r.submitted_by?.username?.toLowerCase() === contributor.username.toLowerCase() ||
         r.alternative_codes?.some(alt => alt.submitted_by?.toLowerCase() === contributor.username.toLowerCase())
  );

  const githubUrl = contributor.github_url || `https://github.com/${contributor.username}`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8 bg-page">
      
      <div>
        <Link
          to="/explore/"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All programs</span>
        </Link>
      </div>

      {/* Contributor Header */}
      <div className="p-6 bg-page rounded-xl border border-line space-y-4 ">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <img
              src={contributor.avatar}
              alt={contributor.display_name}
              className="w-16 h-16 rounded-full object-cover border border-line "
            />
            <div>
              <h1 className="text-2xl font-bold text-ink font-heading">
                {contributor.display_name}
              </h1>
              <div className="text-sm text-muted">
                @{contributor.username}
              </div>
              <p className="text-sm text-soft mt-1">
                {contributor.bio}
              </p>
            </div>
          </div>

          <div>
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary px-3.5 py-1.5 text-sm font-medium inline-flex items-center gap-1.5"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub Profile</span>
              <ExternalLink className="w-3 h-3 text-muted" />
            </a>
          </div>

        </div>

        {/* Stats Row */}
        <div className="pt-3 border-t border-line flex items-center gap-6 text-sm">
          <div>
            <span className="text-muted">Programs:</span>{' '}
            <strong className="text-ink">{userSubmissions.length} active</strong>
          </div>
          <div>
            <span className="text-muted">Role:</span>{' '}
            <strong className="text-brand">
              {contributor.username.toLowerCase() === 'saketkesar' ? 'Maintainer' : 'Community Contributor'}
            </strong>
          </div>
        </div>
      </div>

      {/* Referrals by User */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-ink">
          Programs contributed by {contributor.display_name} ({userSubmissions.length})
        </h2>

        <ProgramList referrals={userSubmissions} />
      </div>

    </div>
  );
};
