import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useData } from '../context/DataContext';
import { ProgramList } from '../components/common/ProgramList';

export const CategoryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categories, referrals } = useData();
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');

  const category = categories.find(c => c.slug === slug || c.id === slug);

  if (!category) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
        <h2 className="text-xl font-bold text-ink">Category Not Found</h2>
        <Link to="/explore/" className="btn btn-secondary inline-block px-3 py-1.5 text-sm">
          Back to Directory
        </Link>
      </div>
    );
  }

  const categoryReferrals = referrals.filter(r => {
    const inCategory = r.category.includes(category.id) || r.category.includes(category.slug);
    if (!inCategory) return false;
    if (selectedSubcategory && !r.subcategories?.includes(selectedSubcategory)) return false;
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      
      <div>
        <Link
          to="/explore/"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All programs</span>
        </Link>
      </div>

      <div className="p-6 bg-page border border-line rounded-xl space-y-3">
        <h1 className="text-2xl font-bold text-ink font-heading">
          {category.name} Referrals
        </h1>
        <p className="text-sm sm:text-sm text-soft">
          {category.description}
        </p>

        {category.subcategories && category.subcategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-line text-sm">
            <button
              onClick={() => setSelectedSubcategory('')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                selectedSubcategory === ''
                  ? 'bg-ink text-page font-medium'
                  : 'bg-panel text-soft hover:bg-line'
              }`}
            >
              All
            </button>

            {category.subcategories.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubcategory(selectedSubcategory === (sub.slug || sub.id) ? '' : (sub.slug || sub.id))}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  selectedSubcategory === (sub.slug || sub.id)
                    ? 'bg-ink text-page font-medium'
                    : 'bg-panel text-soft hover:bg-line'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Referral Cards */}
      <div className="space-y-4">
        <div className="text-sm text-muted">
          Showing {categoryReferrals.length} referral programs
        </div>

        <ProgramList referrals={categoryReferrals} />
      </div>

    </div>
  );
};
