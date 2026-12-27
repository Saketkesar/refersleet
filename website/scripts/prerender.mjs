import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(WEBSITE_DIR, 'dist');
const GENERATED_DIR = path.resolve(WEBSITE_DIR, '..', 'generated');
const SITE_ORIGIN = 'https://saketkesar.github.io';
const BASE_PATH = '/refersleet';
const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}`;

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function canonicalFor(route) {
  if (route === '/' || route === '') return `${SITE_URL}/`;
  const clean = route.startsWith('/') ? route : `/${route}`;
  return `${SITE_URL}${clean}`;
}

function replaceMeta(html, attr, key, content) {
  const escaped = escapeHtml(content);
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*\\/?>`, 'i');
  if (re.test(html)) {
    return html.replace(re, `<meta ${attr}="${key}" content="${escaped}" />`);
  }
  return html.replace('</head>', `  <meta ${attr}="${key}" content="${escaped}" />\n  </head>`);
}

function injectRouteHtml(template, routeInfo) {
  const url = canonicalFor(routeInfo.route);
  const title = routeInfo.title;
  const description = routeInfo.description;

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = replaceMeta(html, 'name', 'title', title);
  html = replaceMeta(html, 'name', 'description', description);
  html = replaceMeta(html, 'property', 'og:title', title);
  html = replaceMeta(html, 'property', 'og:description', description);
  html = replaceMeta(html, 'property', 'og:url', url);
  html = replaceMeta(html, 'name', 'twitter:title', title);
  html = replaceMeta(html, 'name', 'twitter:description', description);
  html = replaceMeta(html, 'name', 'twitter:url', url);

  if (/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i.test(html)) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtml(url)}" />`
    );
  } else {
    html = html.replace('</head>', `  <link rel="canonical" href="${escapeHtml(url)}" />\n  </head>`);
  }

  // Lightweight semantic fallback inside #root so non-JS crawlers see real heading & summary
  const fallback = `<main style="max-width:48rem;margin:0 auto;padding:2.5rem 1rem;font-family:system-ui,sans-serif"><h1>${escapeHtml(routeInfo.heading || title)}</h1><p>${escapeHtml(description)}</p></main>`;
  html = html.replace('<div id="root"></div>', `<div id="root">${fallback}</div>`);

  return html;
}

function writeRoute(template, routeInfo) {
  const html = injectRouteHtml(template, routeInfo);
  if (routeInfo.route === '/') {
    fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html, 'utf-8');
    return;
  }
  const rel = routeInfo.route.replace(/^\/+/, '');
  const outDir = path.join(DIST_DIR, rel);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
}

function generateSitemap(routes) {
  const today = new Date().toISOString().slice(0, 10);
  const indexable = routes.filter((r) => r.sitemap !== false);
  const urls = indexable.map((r) => {
    const loc = escapeXml(canonicalFor(r.route));
    const priority = r.priority || (r.route === '/' ? '1.0' : r.route.startsWith('/referrals/') ? '0.9' : '0.7');
    const lastmod = r.lastmod || today;
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>weekly</changefreq>`,
      `    <priority>${priority}</priority>`,
      '  </url>',
    ].join('\n');
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xml, 'utf-8');
  return indexable.length;
}

function generate404() {
  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Redirecting — Refersleet</title>
    <script>
      (function () {
        var base = '${BASE_PATH}';
        var loc = window.location;
        if (loc.hash && loc.hash.indexOf('#/') === 0) {
          loc.replace(base + loc.hash.slice(1));
          return;
        }
        var path = loc.pathname;
        if (path.indexOf(base) === 0) {
          path = path.slice(base.length);
        }
        if (!path || path === '/404.html') path = '/';
        var query = loc.search ? loc.search.slice(1) : '';
        var target = base + '/?p=' + encodeURIComponent(path) + (query ? '&q=' + encodeURIComponent(query) : '');
        loc.replace(target);
      })();
    </script>
  </head>
  <body>
    <p>Redirecting to <a href="${BASE_PATH}/">Refersleet</a>…</p>
  </body>
</html>
`;
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), html, 'utf-8');
}

function main() {
  const template = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf-8');
  const referrals = readJson(path.join(GENERATED_DIR, 'referrals.json'));
  const categories = readJson(path.join(GENERATED_DIR, 'categories.json'));
  const contributors = readJson(path.join(GENERATED_DIR, 'contributors.json'));

  const routes = [
    {
      route: '/',
      title: 'Refersleet — Community Referral Directory, AI Credits & Cash Rewards (2026)',
      heading: 'Refersleet',
      description: 'Open-source community directory for referral codes, Kuro (₹100/hr), Chatwait (50% ad revenue share), Muse (1B tokens), and AI credits.',
      priority: '1.0',
    },
    {
      route: '/explore',
      title: 'Explore Referral Directory | Refersleet',
      heading: 'Referral Directory',
      description: 'Browse and filter active referral programs, AI compute credits, cashback apps, and promo codes.',
      priority: '0.9',
    },
    {
      route: '/leaderboard',
      title: 'Contributor Leaderboard | Refersleet',
      heading: 'Contributor Leaderboard',
      description: 'Top open-source contributors maintaining referral programs and invite codes on Refersleet.',
    },
    {
      route: '/contributors',
      title: 'Contributors | Refersleet',
      heading: 'Contributors',
      description: 'Community members who submit and verify referral programs on Refersleet.',
      sitemap: false,
    },
    {
      route: '/guides',
      title: 'Tested Referral Guides | Refersleet',
      heading: 'Real Payout Guides',
      description: 'Step-by-step walkthroughs covering eligibility, minimum cashouts, and what actually gets paid.',
      priority: '0.8',
    },
    {
      route: '/guides/kuro-what-i-got-paid',
      title: 'Kuro: What I Actually Got Paid (India Test) | Refersleet',
      heading: 'Kuro: What I Actually Got Paid (India Test)',
      description: 'Real walkthrough of signing up for Kuro, earning ₹100/hr on approved screen recordings, and hitting the ₹300 minimum cashout.',
      priority: '0.9',
    },
    {
      route: '/compare',
      title: 'Program Comparisons | Refersleet',
      heading: 'Program Comparisons',
      description: 'Side-by-side comparisons of payout models, minimum cashouts, devices, and country availability.',
      priority: '0.8',
    },
    {
      route: '/compare/kuro-vs-chatwait',
      title: 'Kuro vs Chatwait: Which Pays Better? | Refersleet',
      heading: 'Kuro vs Chatwait: Which Pays Better?',
      description: 'Compare Kuro and Chatwait by payout model, minimum cashout, device requirements, and country availability.',
      priority: '0.9',
    },
    {
      route: '/api-docs',
      title: 'API Feeds & RSS | Refersleet',
      heading: 'API Feeds & RSS',
      description: 'Public JSON API endpoints and RSS feed for Refersleet referral directory data.',
    },
    {
      route: '/about',
      title: 'About Refersleet',
      heading: 'About Refersleet',
      description: 'Learn how Refersleet maintains a transparent, open-source community referral directory.',
    },
    {
      route: '/disclosure',
      title: 'Affiliate & Referral Disclosure | Refersleet',
      heading: 'Disclosure',
      description: 'How referral links, commissions, and community contributor code rotation work on Refersleet.',
    },
    {
      route: '/faq',
      title: 'FAQ | Refersleet',
      heading: 'Frequently Asked Questions',
      description: 'Answers about submitting codes, fair rotation, verification status, and payouts on Refersleet.',
    },
    {
      route: '/submit',
      title: 'Submit a Referral Program | Refersleet',
      heading: 'Submit a Referral',
      description: 'Contribute a new referral program or invite code to the Refersleet directory.',
      sitemap: false,
    },
  ];

  const payoutMeta = [
    ['upi', 'UPI', 'Programs that pay directly via UPI or instant Indian bank transfer.'],
    ['gift_card', 'Gift Card', 'Programs that redeem rewards as Amazon, brand, or digital gift cards.'],
    ['paypal', 'PayPal', 'Programs offering cashouts directly to a PayPal account.'],
    ['ai_credits', 'AI Credits', 'Free tokens, compute credits, and LLM balances for AI tools.'],
    ['crypto', 'Crypto', 'Programs that pay in USDC, Bitcoin, or other supported tokens.'],
    ['cash', 'Cash / Revenue Share', 'Cash bonuses, bank transfers, or ongoing ad revenue share.'],
    ['discount', 'Discounts / Top-Up Bonus', 'Promo codes, cashback, and extra balance on purchases or top-ups.'],
  ];

  for (const [id, label, description] of payoutMeta) {
    routes.push({
      route: `/payout/${id}`,
      title: `${label} Referral Programs | Refersleet`,
      heading: `${label} Referral Programs`,
      description,
      priority: '0.8',
    });
  }

  for (const ref of referrals) {
    const slug = ref.slug || ref.id;
    routes.push({
      route: `/referrals/${slug}`,
      title: `${ref.name} Referral Program — ${ref.reward?.referred_user || 'Invite & Rewards'} | Refersleet`,
      heading: ref.name,
      description: ref.reward?.description || ref.description || `${ref.name} referral program details on Refersleet.`,
      lastmod: ref.last_verified || ref.submitted_at,
      priority: '0.9',
    });
    const redirectSlug = ref.redirect?.redirect_slug || slug;
    routes.push({
      route: `/r/${redirectSlug}`,
      title: `Redirecting to ${ref.name} | Refersleet`,
      heading: `Redirecting to ${ref.name}`,
      description: `Continue to ${ref.name} via Refersleet.`,
      sitemap: false,
    });
  }

  for (const cat of categories) {
    routes.push({
      route: `/category/${cat.slug}`,
      title: `${cat.name} Referral Programs | Refersleet`,
      heading: `${cat.name} Referral Programs`,
      description: cat.description || `Browse ${cat.name} referral programs on Refersleet.`,
      priority: '0.7',
    });
  }

  for (const contributor of contributors) {
    routes.push({
      route: `/contributors/${contributor.username}`,
      title: `${contributor.display_name || contributor.username} (@${contributor.username}) | Refersleet`,
      heading: contributor.display_name || contributor.username,
      description: contributor.bio || `Referral contributions by @${contributor.username} on Refersleet.`,
      priority: '0.5',
    });
  }

  for (const routeInfo of routes) {
    writeRoute(template, routeInfo);
  }

  const sitemapCount = generateSitemap(routes);
  generate404();

  console.log(`✓ Pre-rendered ${routes.length} static HTML routes with unique title, description & canonical`);
  console.log(`✓ Generated dist/sitemap.xml (${sitemapCount} URLs)`);
  console.log(`✓ Generated dist/404.html (SPA fallback + #/ legacy redirect)`);
}

main();
