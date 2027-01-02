import React from 'react';
import { Link } from 'react-router-dom';

const LINKS = [['/explore/', 'Directory'], ['/guides/', 'Guides'], ['/faq/', 'FAQ'], ['/about/', 'About'], ['/disclosure/', 'Disclosure'], ['/api-docs/', 'API and RSS'], ['/submit/', 'Add a code']];

export const Footer: React.FC = () => (
  <footer className="border-t border-line mt-20 py-10">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col gap-4 text-sm text-muted">
      <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
        {LINKS.map(([to, label]) => <Link key={to} to={to} className="hover:text-ink">{label}</Link>)}
        <a href="https://github.com/Saketkesar/refersleet" target="_blank" rel="noopener noreferrer" className="hover:text-ink">GitHub</a>
        <a href="mailto:kesarsaket607@gmail.com" className="hover:text-ink">Contact</a>
      </nav>
      <p>Refersleet is an open-source referral directory maintained by Saket Kesar.</p>
    </div>
  </footer>
);
