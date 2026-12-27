import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen } from 'lucide-react';
import { EarningsCalculator } from '../components/common/EarningsCalculator';

interface GuideItem {
  slug: string;
  title: string;
  summary: string;
  readTime: string;
  relatedSlug: string;
  updatedAt: string;
  sections: Array<{ heading: string; body: string }>;
}

const GUIDES: GuideItem[] = [
  {
    slug: 'kuro-what-i-got-paid',
    title: 'Kuro: What I Actually Got Paid (India Test)',
    summary: 'Real walkthrough of signing up, recording approved screen hours at ₹100/hr, hitting the ₹300 minimum cashout, and claiming the ₹100 welcome bonus.',
    readTime: '3 min read',
    relatedSlug: 'kuro',
    updatedAt: '2026-12-27',
    sections: [
      {
        heading: 'How the ₹100 welcome bonus works',
        body: 'Join through a referral link, finish onboarding, and complete your first approved recording hour. Both you and the referrer qualify for the ₹100 bonus once the hour is verified.',
      },
      {
        heading: 'Hourly rate vs. actual payout',
        body: 'Approved screen-recording time accrues at ₹100/hour. Keep in mind only active, eligible work sessions count — idle desktop time or private/sensitive tabs should be paused before recording.',
      },
      {
        heading: 'Reaching the ₹300 minimum cashout',
        body: 'You need ₹300 in approved balance before requesting a payout. With the ₹100 welcome bonus, roughly 2 approved recording hours gets you to the threshold (or 3 hours without any bonus).',
      },
      {
        heading: 'Tips before you start',
        body: 'Avoid recording passwords, banking tabs, or client NDA screens. Use a clean browser profile dedicated to eligible tasks so sessions approve smoothly without rejection.',
      },
    ],
  },
];

export const GuidesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const activeGuide = slug ? GUIDES.find((g) => g.slug === slug) : null;

  useEffect(() => {
    document.title = activeGuide
      ? `${activeGuide.title} | Refersleet`
      : 'Tested Referral Guides | Refersleet';
  }, [activeGuide]);

  if (activeGuide) {
    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Link
          to="/guides"
          className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-stone-900 font-mono"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>refersleet / guides</span>
        </Link>

        <header className="space-y-2">
          <div className="flex items-center gap-2 text-[11px] font-mono text-stone-500">
            <span>{activeGuide.readTime}</span>
            <span>·</span>
            <span>Updated {activeGuide.updatedAt}</span>
          </div>
          <h1 className="text-3xl font-bold text-stone-900 dark:text-stone-100">
            {activeGuide.title}
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed dark:text-stone-400">
            {activeGuide.summary}
          </p>
        </header>

        <div className="space-y-5">
          {activeGuide.sections.map((section) => (
            <section
              key={section.heading}
              className="p-5 bg-white border border-stone-200 rounded-xl space-y-1.5 dark:bg-stone-900 dark:border-stone-800"
            >
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                {section.heading}
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed dark:text-stone-300">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        {activeGuide.relatedSlug === 'kuro' && <EarningsCalculator />}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            to={`/referrals/${activeGuide.relatedSlug}`}
            className="notion-btn-orange px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <span>Open {activeGuide.relatedSlug} listing</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/compare/kuro-vs-chatwait"
            className="notion-btn-white px-4 py-2 text-xs"
          >
            Compare Kuro vs Chatwait
          </Link>
        </div>
      </article>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono text-orange-600">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Tested Guides</span>
        </div>
        <h1 className="text-3xl font-bold text-stone-900 dark:text-stone-100">
          Real Payout Guides
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          Honest step-by-step walkthroughs covering eligibility, minimum cashouts, and what actually gets paid.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            to={`/guides/${guide.slug}`}
            className="notion-card p-5 block space-y-2"
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-stone-400">
              <span>{guide.readTime}</span>
              <span>Updated {guide.updatedAt}</span>
            </div>
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              {guide.title}
            </h2>
            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              {guide.summary}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};
