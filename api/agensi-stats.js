'use strict';

const profile = 'https://www.agensi.io/creators/souradeep-ghosh';
const renderOrigin = 'https://souradeep-engineering-portfolio.onrender.com';
const freshFor = 45_000;
const retryAfter = 15_000;
const maxStale = 86_400_000;
let cached, pending, attempted = 0, failed = false;

function decode(text) {
  const named = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
  return text.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi, (original, entity) => {
    if (entity[0] !== '#') return named[entity.toLowerCase()];
    const hex = entity[1].toLowerCase() === 'x';
    const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : original;
  });
}
const number = text => {
  if (!/^\d+(?:,\d{3})*$/.test(text)) throw Error('Invalid count');
  const n = Number(text.replaceAll(',', ''));
  if (!Number.isSafeInteger(n)) throw Error('Count outside range');
  return n;
};

function parseMarketplace(html) {
  // Use the public server-rendered profile and card labels, not session
  // credentials, executable hydration data, likes, ratings or view counts.
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<!--[\s\S]*?-->/gi, '');
  const heading = /<h2\b[^>]*>\s*Skills by Souradeep Ghosh \(([\d,]+)\)\s*<\/h2>/i.exec(markup);
  if (!heading) throw Error('Creator catalog unavailable');
  const count = number(heading[1]);
  const totals = [...markup.slice(0, heading.index).matchAll(/<\/svg>\s*([\d,]+)\s+uses?\s*<\/div>/gi)];
  if (totals.length !== 1) throw Error('Creator total unavailable');
  const total = number(totals[0][1]);
  const catalog = markup.slice(heading.index);
  const anchors = [...catalog.matchAll(/<a\b[^>]*><\/a>/gi)].flatMap(anchor => {
    const slug = /\shref="\/skills\/([a-z0-9-]+)"/.exec(anchor[0])?.[1];
    const name = /\saria-label="Open ([^"]+)"/.exec(anchor[0])?.[1];
    return slug && name ? [{ index: anchor.index, end: anchor.index + anchor[0].length, slug, name: decode(name).trim() }] : [];
  });
  if (anchors.length !== count || new Set(anchors.map(x => x.slug)).size !== count) throw Error('Creator catalog incomplete');
  const skills = anchors.map(({ slug, name, end }, i) => {
    const fragment = catalog.slice(end, anchors[i + 1]?.index);
    const uses = [...fragment.matchAll(/\stitle="([\d,]+) uses?"/gi)];
    if (uses.length !== 1 || !name || name.length > 200) throw Error('Skill card format changed');
    return { slug, name, uses: number(uses[0][1]) };
  });
  if (skills.reduce((sum, skill) => sum + skill.uses, 0) !== total) throw Error('Creator totals disagree');
  const top = skills.filter(skill => skill.uses > 0)
    .sort((a, b) => b.uses - a.uses || a.name.localeCompare(b.name, 'en') || a.slug.localeCompare(b.slug))
    .slice(0, 5);
  return { total, count, top };
}

async function readStats() {
  const now = Date.now();
  if (pending) return pending;
  if (cached && !failed && now - Date.parse(cached.checkedAt) < freshFor) return cached;
  if (failed && now - attempted < retryAfter) {
    return cached && now - Date.parse(cached.checkedAt) < maxStale ? { ...cached, stale: true } : null;
  }
  attempted = now;
  pending = (async () => {
    try {
      const response = await fetch(profile, {
        redirect: 'error',
        headers: { accept: 'text/html', 'accept-language': 'en-US,en;q=0.9' },
        signal: AbortSignal.timeout(8_000),
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw Error('Agensi unavailable');
      const html = await response.text();
      if (html.length > 5_000_000) throw Error('Catalog too large');
      cached = { ...parseMarketplace(html), checkedAt: new Date().toISOString(), stale: false };
      failed = false;
      return cached;
    } catch {
      failed = true;
      return cached && Date.now() - Date.parse(cached.checkedAt) < maxStale ? { ...cached, stale: true } : null;
    } finally {
      pending = null;
    }
  })();
  return pending;
}

async function endpoint(req, res) {
  res.setHeader('Access-Control-Allow-Origin', renderOrigin);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const data = await readStats();
  res.setHeader('Vercel-CDN-Cache-Control', data && !data.stale ? 'public, s-maxage=40' : 'public, s-maxage=10');
  return res.status(data ? 200 : 503).json(data || { error: 'Agensi usage is temporarily unavailable' });
}

module.exports = endpoint;
module.exports.parseMarketplace = parseMarketplace;
