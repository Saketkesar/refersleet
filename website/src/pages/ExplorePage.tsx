import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, RotateCcw, ShieldCheck } from 'lucide-react';
import { useData } from '../context/DataContext';
import { ProgramList } from '../components/common/ProgramList';
import { isVerified } from '../utils/verification';

export const ExplorePage: React.FC = () => {
  const { referrals, categories } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const queryParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || '';
  const sortParam = searchParams.get('sort') || 'checked';
  const tagParam = searchParams.get('tag') || '';
  const verifiedOnlyParam = searchParams.get('verified_only') === 'true';

  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedSort, setSelectedSort] = useState(sortParam);
  const [selectedTag, setSelectedTag] = useState(tagParam);
  const [verifiedOnly, setVerifiedOnly] = useState(verifiedOnlyParam);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    referrals.forEach(r => r.tags?.forEach(t => set.add(t)));
    return Array.from(set);
  }, [referrals]);

  const filteredReferrals = useMemo(() => {
    return referrals.filter(r => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = r.name.toLowerCase().includes(q);
        const matchDesc = r.description.toLowerCase().includes(q);
        const matchReward = r.reward.description.toLowerCase().includes(q);
        const matchTag = r.tags.some(t => t.toLowerCase().includes(q));
        const matchCode = r.code?.toLowerCase().includes(q) || r.alternative_codes?.some(ac => ac.code.toLowerCase().includes(q));
        if (!matchName && !matchDesc && !matchReward && !matchTag && !matchCode) return false;
      }

      if (selectedCategory && !r.category.includes(selectedCategory)) return false;
      if (selectedTag && !r.tags.includes(selectedTag)) return false;
      if (verifiedOnly && (!isVerified(r))) return false;

      return true;
    }).sort((a, b) => {
      if (selectedSort === 'newest') {
        return new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime();
      }
      if (selectedSort === 'name') {
        return a.name.localeCompare(b.name);
      }
      // default: most recently checked
      return b.last_verified.localeCompare(a.last_verified);
    });
  }, [referrals, searchQuery, selectedCategory, selectedTag, verifiedOnly, selectedSort]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedSort('checked');
    setSelectedTag('');
    setVerifiedOnly(false);
    setSearchParams({});
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-4xl font-bold text-ink font-heading">
          All referral programs
        </h1>
        <p className="text-sm sm:text-sm text-muted mt-1">
          Search by name, reward or code, and filter by category.
        </p>
      </div>

      {/* Filter Properties Bar */}
      <div className="p-3 bg-page border border-line rounded-lg space-y-3 ">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          
          <div className="sm:col-span-6 relative">
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by name, reward, tag..."
              className="w-full pl-8 pr-3 py-1.5 bg-panel border border-line rounded-md text-sm text-ink placeholder-muted focus:outline-none focus:border-brand"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-panel border border-line rounded-md text-sm text-soft focus:outline-none focus:border-brand"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-panel border border-line rounded-md text-sm text-soft focus:outline-none focus:border-brand"
            >
              <option value="confidence">Highest Confidence</option>
              <option value="newest">Recently Added</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>

        </div>

        {/* Tag chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line text-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-muted text-xs">Tags:</span>
            {allTags.slice(0, 7).map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
                  selectedTag === tag
                    ? 'bg-brand text-white'
                    : 'bg-panel text-soft hover:bg-line'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>

          {(searchQuery || selectedCategory || selectedTag || verifiedOnly) && (
            <button
              onClick={handleReset}
              className="text-muted hover:text-ink text-sm font-medium flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-muted">
        Showing {filteredReferrals.length} referral programs
      </div>

      {/* Cards Grid */}
      <ProgramList referrals={filteredReferrals} />

    </div>
  );
};
