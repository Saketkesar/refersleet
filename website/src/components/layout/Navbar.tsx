import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Moon, Sun } from 'lucide-react';

const LINKS = [
  { to: '/explore/', label: 'Directory' },
  { to: '/guides/', label: 'Guides' },
  { to: '/compare/', label: 'Compare' },
  { to: '/leaderboard/', label: 'Leaderboard' },
];

export const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const { pathname } = useLocation();

  // The inline script in index.html has already set the class before first paint.
  useEffect(() => setIsDark(document.documentElement.classList.contains('dark')), []);
  useEffect(() => setOpen(false), [pathname]);

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('refersleet-theme', next ? 'dark' : 'light'); } catch { /* ignore */ }
  };

  const link = (l: (typeof LINKS)[number]) => (
    <Link key={l.to} to={l.to} className={`py-2 text-sm font-semibold ${pathname.startsWith(l.to.slice(0, -1)) ? 'text-brand' : 'text-soft hover:text-ink'}`}>
      {l.label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 bg-page border-b border-line">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="Refersleet home">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt="Refersleet"
              className="h-6 sm:h-7 w-auto object-contain"
            />
          </Link>
          <nav className="hidden md:flex gap-6" aria-label="Main">{LINKS.map(link)}</nav>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggle} className="p-2 rounded-md text-muted hover:text-ink cursor-pointer" aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <Link to="/submit/" className="btn btn-primary whitespace-nowrap">Add a code</Link>
          <button type="button" onClick={() => setOpen(!open)} className="md:hidden p-2" aria-label="Menu" aria-expanded={open}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {open && <nav className="md:hidden grid px-4 pb-3 border-t border-line" aria-label="Mobile">{LINKS.map(link)}</nav>}
    </header>
  );
};
