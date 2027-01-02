import referrals from '../../../generated/referrals.json';
import categories from '../../../generated/categories.json';
import contributors from '../../../generated/contributors.json';
import { PAYOUT_LIST } from './payouts';

export const SITE_URL = 'https://saketkesar.github.io/refersleet';

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  index: boolean;
  jsonLd?: object;
  lastmod?: string;
}

const clip = (text: string, max = 158) =>
  text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`;

export const urlFor = (path: string) => `${SITE_URL}${path}`;

const page = (path: string, title: string, description: string, extra: Partial<PageMeta> = {}): PageMeta => ({
  path, title, description: clip(description), index: true, ...extra,
});

const crumbs = (items: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'] as [string, string], ...items].map(([name, path], i) => ({
    '@type': 'ListItem', position: i + 1, name, item: urlFor(path),
  })),
});

const active = referrals.filter((r) => r.status === 'active');

export const PAGES: PageMeta[] = [
  page('/', 'Referral codes and signup bonuses | Refersleet',
    `Referral codes and invite links for ${active.length} apps: what you get, the code to copy and when it was last checked. Kuro, Chatwait, Muse and more.`,
    {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'WebSite', name: 'Refersleet', url: urlFor('/') },
          { '@type': 'ItemList', itemListElement: active.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.name, url: urlFor(`/referrals/${r.slug}/`) })) },
        ],
      },
    }),
  page('/explore/', 'All referral programs | Refersleet', 'Search referral programs by name, reward or code, and filter by category.'),
  page('/leaderboard/', 'Contributor leaderboard | Refersleet', 'People who submit and maintain referral programs on Refersleet.'),
  page('/contributors/', 'Contributors | Refersleet', 'Community members who submit referral programs on Refersleet.', { index: false }),
  page('/guides/', 'Referral payout guides | Refersleet', 'Walkthroughs covering eligibility, minimum cashouts and how each reward is paid.'),
  page('/guides/kuro-what-i-got-paid/', 'Kuro: what I got paid (India test) | Refersleet', 'Signing up for Kuro, earning per approved recording hour and reaching the minimum cashout.'),
  page('/compare/', 'Compare referral programs | Refersleet', 'Side-by-side comparisons of payout, minimum cashout, devices and countries.'),
  page('/compare/kuro-vs-chatwait/', 'Kuro vs Chatwait: which pays better? | Refersleet', 'Kuro and Chatwait compared on payout model, minimum cashout, devices and countries.'),
  page('/api-docs/', 'API and RSS feeds | Refersleet', 'Public JSON endpoints and RSS feed for the Refersleet referral directory.'),
  page('/about/', 'About Refersleet', 'How the open-source Refersleet referral directory works and who maintains it.'),
  page('/disclosure/', 'Referral disclosure | Refersleet', 'How referral links, rewards and contributor code rotation work on Refersleet.'),
  page('/faq/', 'FAQ | Refersleet', 'Questions about submitting codes, code rotation and what Checked means.'),
  page('/submit/', 'Add a referral code | Refersleet', 'Submit a referral program or invite code to Refersleet.', { index: false }),

  ...PAYOUT_LIST.map((p) => page(`/payout/${p.id}/`, `${p.label} referral programs | Refersleet`, p.description, {
    index: active.some((r) => (r.payout_methods as string[] | undefined)?.includes(p.id)),
    jsonLd: crumbs([[p.label, `/payout/${p.id}/`]]),
  })),
  ...categories.map((c) => page(`/category/${c.slug}/`, `${c.name} referral codes | Refersleet`, c.description || `${c.name} referral programs.`, {
    index: active.some((r) => r.category.includes(c.id) || r.category.includes(c.slug)),
    jsonLd: crumbs([[c.name, `/category/${c.slug}/`]]),
  })),
  ...referrals.map((r) => {
    const code = (r as { code?: string }).code;
    return page(`/referrals/${r.slug}/`,
      code ? `${r.name} referral code: ${code} | Refersleet` : `${r.name} referral link and bonus | Refersleet`,
      `${r.name} referral ${code ? `code ${code}` : 'link'}: ${r.reward.referred_user}. ${r.reward.description}`,
      { lastmod: r.last_verified, jsonLd: crumbs([['All programs', '/explore/'], [r.name, `/referrals/${r.slug}/`]]) });
  }),
  ...referrals.map((r) => page(`/r/${r.redirect?.redirect_slug || r.slug}/`, `Continue to ${r.name} | Refersleet`, `Continue to ${r.name}.`, { index: false })),
  ...contributors.map((c) => page(`/contributors/${c.username}/`, `${c.display_name || c.username} on Refersleet`,
    c.bio || `Referral programs shared by ${c.username} on Refersleet.`, { index: c.approved_submissions > 0 })),
];

const NOT_FOUND: PageMeta = { path: '/404.html', title: 'Page not found | Refersleet', description: 'That page does not exist.', index: false };

export function metaFor(pathname: string): PageMeta {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return PAGES.find((p) => p.path === path) ?? NOT_FOUND;
}
