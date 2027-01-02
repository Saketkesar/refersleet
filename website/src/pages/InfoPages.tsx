import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, Github, Mail, Sparkles, CheckCircle2, ArrowUpRight } from 'lucide-react';

export const AboutPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-10 bg-page">
    
    {/* Breadcrumb & Header */}
    <div className="space-y-3">
      <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight font-heading">
        About Refersleet
      </h1>
      <p className="text-base sm:text-lg text-soft leading-relaxed">
        An open-source, community-run directory of referral codes, automatic coupon finders, and developer API perks.
      </p>
    </div>

    {/* Document Content */}
    <div className="space-y-8 text-sm text-ink leading-relaxed">
      
      {/* Callout Box */}
      <div className="bg-panel rounded-lg p-4 space-y-1.5">
        <div className="font-bold text-ink text-sm  ">
          Our Mission
        </div>
        <p className="text-soft text-sm sm:text-sm leading-relaxed">
          The internet is filled with spammy coupon aggregators that display expired or misleading promo codes. Refersleet replaces them with a clean, transparent, GitHub-powered open directory where each offer shows when it was last checked.
        </p>
      </div>

      {/* Core Principles */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-ink">
          How Refersleet Works
        </h2>
        
        <ul className="space-y-3 text-soft">
          <li><strong className="text-ink">Anyone can add a code</strong> with the web form or a pull request on GitHub.</li>
          <li><strong className="text-ink">Entries carry a check date.</strong> Readers can report expired or changed offers.</li>
          <li><strong className="text-ink">The data is public,</strong> stored as Markdown files in the GitHub repository under MIT.</li>
        </ul>
      </div>

      {/* Maintainer Info */}
      <div className="p-5 bg-page border border-line rounded-xl space-y-3">
        <h3 className="text-sm font-bold text-ink">
          Created & Maintained by Saket Kesar
        </h3>
        <p className="text-sm sm:text-sm text-soft leading-relaxed">
          Refersleet is an open-source project founded to build a distraction-free, privacy-friendly referral directory. Have a question or want to collaborate?
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-sm">
          <a
            href="https://github.com/Saketkesar"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary px-3 py-1.5 inline-flex items-center gap-1.5 font-medium"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub (@Saketkesar)</span>
            <ArrowUpRight className="w-3 h-3 text-muted" />
          </a>

          <a
            href="mailto:kesarsaket607@gmail.com"
            className="btn btn-primary px-3 py-1.5 inline-flex items-center gap-1.5 font-medium"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>kesarsaket607@gmail.com</span>
          </a>
        </div>
      </div>

    </div>

  </div>
);

export const DisclosurePage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8 bg-page">
    <h1 className="text-3xl sm:text-4xl font-bold text-ink font-heading">
      Transparency & Affiliate Disclosure
    </h1>
    <div className="p-6 bg-page border border-line rounded-xl space-y-4 text-sm sm:text-sm text-soft leading-relaxed">
      <p>
        Refersleet is free to use. To support hosting, domain names, and continuous verification, some links on this platform are referral or partner links where the submitter or Refersleet may receive bonus points or credits when you sign up.
      </p>
      <p>
        <strong>No Bias Guarantee:</strong> We never promote broken deals for affiliate commissions. If a referral program ends or reduces its payout, it is immediately updated based on community reports.
      </p>
    </div>
  </div>
);

export const FAQPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8 bg-page">
    <h1 className="text-3xl sm:text-4xl font-bold text-ink font-heading">
      Frequently Asked Questions
    </h1>
    <div className="space-y-4">
      {[
        {
          q: 'How do I add my referral link to Refersleet?',
          a: 'Visit the Submit Referral page, fill out the form with your link, logo, and reward details, and send it to kesarsaket607@gmail.com or open a Pull Request on GitHub.'
        },
        {
          q: 'Is Refersleet free to use?',
          a: 'Yes. There are no paywalls. The site uses Simple Analytics, a privacy-focused, cookie-free visitor counter.'
        },
        {
          q: 'What does “Checked” mean?',
          a: 'It is the date the program entry was last verified. Rewards can change at any time, so confirm the terms on the official site.'
        }
      ].map((faq, i) => (
        <div key={i} className="p-5 bg-page border border-line rounded-xl space-y-1.5 ">
          <h3 className="font-bold text-ink text-sm">{faq.q}</h3>
          <p className="text-sm sm:text-sm text-soft leading-relaxed">{faq.a}</p>
        </div>
      ))}
    </div>
  </div>
);
