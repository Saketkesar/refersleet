import fs from 'fs';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const RSS_PATH = 'generated/rss.xml';
const STATE_PATH = 'generated/telegram-posted.json';

interface RssItem {
  guid: string;
  title: string;
  link: string;
  description: string;
}

function decodeXml(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function parseRssItems(xml: string): RssItem[] {
  const items: RssItem[] = [];
  const matches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
  for (const m of matches) {
    const block = m[1];
    const get = (tag: string) => {
      const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
      return match ? decodeXml(match[1]) : '';
    };
    const title = get('title');
    const link = get('link');
    const guid = get('guid') || link || title;
    const description = get('description');
    if (title && link) {
      items.push({ guid, title, link, description });
    }
  }
  return items;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function sendTelegramMessage(item: RssItem) {
  const text = [
    `<b>${escapeHtml(item.title)}</b>`,
    item.description ? escapeHtml(item.description.slice(0, 280)) : '',
    `<a href="${escapeHtml(item.link)}">Claim on Refersleet →</a>`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: false,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Telegram API ${res.status}: ${errText}`);
  }
}

async function main() {
  if (!BOT_TOKEN || !CHAT_ID) {
    console.log('ℹ️  TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured — skipping Telegram broadcast.');
    return;
  }

  if (!fs.existsSync(RSS_PATH)) {
    console.log(`ℹ️  ${RSS_PATH} not found — skipping.`);
    return;
  }

  const xml = fs.readFileSync(RSS_PATH, 'utf-8');
  const items = parseRssItems(xml);
  const posted: string[] = fs.existsSync(STATE_PATH)
    ? JSON.parse(fs.readFileSync(STATE_PATH, 'utf-8'))
    : [];
  const postedSet = new Set(posted);

  const fresh = items.filter((i) => !postedSet.has(i.guid));
  if (fresh.length === 0) {
    console.log('✓ No new RSS items to post to Telegram.');
    return;
  }

  // Send oldest first, cap at 5 per run to avoid spamming on initial setup
  const batch = fresh.slice(0, 5);
  for (const item of batch) {
    await sendTelegramMessage(item);
    postedSet.add(item.guid);
    console.log(`✓ Posted to Telegram: ${item.title}`);
  }

  fs.mkdirSync('generated', { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify([...postedSet], null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
