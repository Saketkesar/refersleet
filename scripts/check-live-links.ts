import fs from 'fs';
import path from 'path';
import { glob } from 'glob';
import matter from 'gray-matter';

interface CheckResult {
  slug: string;
  name: string;
  field: string;
  url: string;
  status: number | null;
  ok: boolean;
  error?: string;
}

const TIMEOUT_MS = 10000;
const USER_AGENT = 'Mozilla/5.0 (compatible; RefersleetLinkChecker/1.0; +https://github.com/Saketkesar/refersleet)';

async function checkUrl(url: string): Promise<{ status: number | null; ok: boolean; error?: string }> {
  const attempt = async (method: 'HEAD' | 'GET') => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method,
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'User-Agent': USER_AGENT },
      });
      // Some hosts block HEAD (405/403) or bots (403/429 behind Cloudflare) while returning 200 to browsers
      return { status: res.status, ok: res.status >= 200 && res.status < 400 };
    } catch (err: any) {
      return { status: null, ok: false, error: err?.name === 'AbortError' ? 'Timeout (10s)' : String(err?.message || err) };
    } finally {
      clearTimeout(timer);
    }
  };

  let res = await attempt('HEAD');
  if (!res.ok && (res.status === 405 || res.status === 403 || res.status === 400 || res.status === null)) {
    res = await attempt('GET');
  }
  return res;
}

async function main() {
  const files = await glob('referrals/**/*.md');
  const results: CheckResult[] = [];

  for (const file of files.sort()) {
    const raw = fs.readFileSync(file, 'utf-8');
    const { data } = matter(raw);
    if (data.status === 'archived' || data.status === 'expired') continue;

    const urls: Array<[string, string | undefined]> = [
      ['official_website', data.official_website],
      ['terms_url', data.terms_url],
      ['redirect.destination_url', data.redirect?.destination_url],
    ];

    const seen = new Set<string>();
    for (const [field, url] of urls) {
      if (!url || seen.has(url)) continue;
      seen.add(url);
      const checked = await checkUrl(url);
      results.push({
        slug: data.slug || path.basename(file, '.md'),
        name: data.name || path.basename(file, '.md'),
        field,
        url,
        ...checked,
      });
      const icon = checked.ok ? '✓' : '✗';
      console.log(`  ${icon} ${data.slug} (${field}): ${checked.status ?? checked.error} ${url}`);
    }
  }

  const failures = results.filter((r) => !r.ok);
  fs.mkdirSync('generated', { recursive: true });
  fs.writeFileSync(
    'generated/link-report.json',
    JSON.stringify({ checked_at: new Date().toISOString(), total: results.length, failures }, null, 2)
  );

  // Also emit markdown summary for GitHub Actions issue body
  if (failures.length > 0) {
    const lines = [
      `Automated weekly link check found **${failures.length}** failing link(s) out of ${results.length} checked.`,
      '',
      '| Program | Field | Status | URL |',
      '| :--- | :--- | :--- | :--- |',
      ...failures.map((f) => `| \`${f.slug}\` | \`${f.field}\` | ${f.status ?? f.error ?? 'error'} | ${f.url} |`),
      '',
      '_Note: Some sites behind Cloudflare/bot protection return 403/429 to automated checks — please verify manually before marking expired._',
    ];
    fs.writeFileSync('/tmp/dead-links-report.md', lines.join('\n'));
    console.log(`\n⚠️  ${failures.length} link(s) failed. Report saved to generated/link-report.json`);
  } else {
    console.log(`\n✨ All ${results.length} referral links are healthy!`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
