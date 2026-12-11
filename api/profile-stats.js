'use strict';
const FRESH_MS = 55_000;
const STALE_MS = 86_400_000;
const handles = { codeforces: 'ghshsour', leetcode: 'IHihugfgUY', github: 'TopoVista' };
const renderOrigin = 'https://souradeep-engineering-portfolio.onrender.com';
const cache = new Map();

async function upstream(url, options = {}, format = 'json') {
  const response = await fetch(url, { ...options, redirect: 'error',
    signal: AbortSignal.timeout(8_000),
    headers: { accept: format === 'json' ? 'application/json' : 'text/html', ...options.headers },
  });
  if (!response.ok) throw Error('Upstream unavailable');
  return response[format]();
}

const integer = value => Number.isSafeInteger(value) && value >= 0;
async function codeforces() {
  const endpoint = 'https://codeforces.com/api/';
  const handle = handles.codeforces;
  async function query(method, params) {
    const { status, result } = await upstream(endpoint + method + '?' + new URLSearchParams(params));
    if (status !== 'OK' || !Array.isArray(result)) throw Error('Invalid Codeforces response');
    return result;
  }
  const [[profile], submissions] = await Promise.all([
    query('user.info', { handles: handle }),
    query('user.status', { handle, from: 1, count: 10_000 }),
  ]);
  if (!profile || profile.handle.toLowerCase() !== handle || submissions.length === 10_000) throw Error('Invalid Codeforces history');
  const solved = new Set();
  for (const { verdict, problem } of submissions) {
    if (verdict !== 'OK' || !problem?.index) continue;
    if (problem.contestId) solved.add('contest:' + problem.contestId + ':' + problem.index);
    else if (problem.problemsetName) solved.add('set:' + problem.problemsetName + ':' + problem.index);
    else if (problem.name) solved.add('name:' + problem.name + ':' + problem.index);
  }
  return { rating: profile.rating ?? null, peak: profile.maxRating ?? null,
    rank: profile.rank ?? null, solved: solved.size };
}

async function leetcode() {
  const query = `query PublicPortfolio($username: String!) {
    matchedUser(username: $username) {
      username
      submitStatsGlobal { acSubmissionNum { difficulty count } }
      badges { displayName }
    }
    userContestRanking(username: $username) { rating attendedContestsCount }
  }`;
  const { data, errors } = await upstream('https://leetcode.com/graphql', {
    method: 'POST', headers: { 'content-type': 'application/json',
      referer: 'https://leetcode.com/u/' + handles.leetcode + '/' },
    body: JSON.stringify({ query, variables: { username: handles.leetcode } }),
  });
  const profile = data?.matchedUser;
  if (errors?.length || profile?.username !== handles.leetcode || !profile.submitStatsGlobal?.acSubmissionNum) {
    throw Error('Invalid LeetCode response');
  }
  const stats = Object.fromEntries(profile.submitStatsGlobal.acSubmissionNum.map(row => [row.difficulty, row.count]));
  if (!['All', 'Easy', 'Medium', 'Hard'].every(label => integer(stats[label]))) throw Error('Invalid LeetCode counts');
  const rating = data.userContestRanking?.rating;
  return { solved: stats.All, easy: stats.Easy, medium: stats.Medium, hard: stats.Hard,
    rating: Number.isFinite(rating) ? Math.round(rating) : null,
    contests: data.userContestRanking?.attendedContestsCount ?? null,
    badges: (profile.badges ?? []).map(badge => badge.displayName).filter(name => typeof name === 'string') };
}

function parseContributionCalendar(html) {
  const tooltips = new Map();
  for (const [, attributes, body] of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g)) {
    const id = /\bfor="(contribution-day-component-[\d-]+)"/.exec(attributes)?.[1];
    if (!id) continue;
    const value = /^\s*(?:([\d,]+)|No) contributions? on /.exec(body);
    if (value) tooltips.set(id, value[1] ? Number(value[1].replaceAll(',', '')) : 0);
  }
  const days = new Map();
  for (const [tag] of html.matchAll(/<td\b[^>]*\bContributionCalendar-day\b[^>]*>/g)) {
    const date = /\bdata-date="(\d{4}-\d\d-\d\d)"/.exec(tag)?.[1];
    const level = /\bdata-level="([0-4])"/.exec(tag)?.[1];
    const id = /\bid="(contribution-day-component-[\d-]+)"/.exec(tag)?.[1];
    if (date && level !== undefined) days.set(date, [date, Number(level), tooltips.get(id) ?? null]);
  }
  const result = Array.from(days.values()).sort(([a], [b]) => a.localeCompare(b));
  if (result.length < 300 || result.length > 380) throw Error('GitHub calendar format changed');
  return { days: result, total: result.every(([, , count]) => integer(count))
    ? result.reduce((sum, [, , count]) => sum + count, 0) : null };
}

async function github() {
  return parseContributionCalendar(await upstream('https://github.com/users/' + handles.github + '/contributions',
    { headers: { 'accept-language': 'en-US,en;q=0.9' } }, 'text'));
}

async function providerResult(name, load) {
  const current = cache.get(name) ?? {};
  cache.set(name, current);
  if (current.good && Date.now() - current.checked < FRESH_MS) return current.good;
  if (!current.pending) current.pending = (async () => {
    try {
      current.good = { ...await load(), updatedAt: new Date().toISOString(), stale: false };
      current.checked = Date.now();
      return current.good;
    } catch {
      return current.good && Date.now() - current.checked < STALE_MS
        ? { ...current.good, stale: true } : null;
    } finally {
      current.pending = null;
    }
  })();
  return current.pending;
}

async function endpoint(req, res) {
  // Cross-origin only for the portfolio's Render mirror. Vercel uses same-origin.
  res.setHeader('Access-Control-Allow-Origin', renderOrigin);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const [cf, lc, gh] = await Promise.all([
    providerResult('codeforces', codeforces),
    providerResult('leetcode', leetcode),
    providerResult('github', github),
  ]);
  const complete = [cf, lc, gh].every(item => item && !item.stale);
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.setHeader('Vercel-CDN-Cache-Control', complete ? 'public, s-maxage=45, stale-while-revalidate=30' : 'public, s-maxage=10');
  return res.status(cf || lc || gh ? 200 : 503).json({ codeforces: cf, leetcode: lc, github: gh });
}

module.exports = endpoint;
module.exports.parseContributionCalendar = parseContributionCalendar;
