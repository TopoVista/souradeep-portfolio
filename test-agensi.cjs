'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { parseMarketplace } = require('./api/agensi-stats');
const make = (cards, total, count = cards.length) => `<main><div><svg></svg>${total}<!-- --> uses</div>
<h2 class="heading">Skills by Souradeep Ghosh (${count})</h2>${cards.join('')}</main>`;
const card = (slug, name, uses) => `<article><a href="/skills/${slug}" aria-label="Open ${name}"></a>
<span title="8 likes">8</span><span title="${uses} uses">${uses}</span></article>`;
const first = card('one', 'Checked &amp; verified', '1,200');
const second = card('two', 'Another skill', 3);
const third = card('three', 'Unused', 0);
assert.deepEqual(parseMarketplace(make([second, first, third], '1,203')), {
  total: 1203, count: 3,
  top: [{ slug: 'one', name: 'Checked & verified', uses: 1200 }, { slug: 'two', name: 'Another skill', uses: 3 }]
});
assert.deepEqual(parseMarketplace(make([third], 0)).top, []);
assert.throws(() => parseMarketplace(make([first, second], 1200)), /totals disagree/);
assert.throws(() => parseMarketplace(make([first], 1200, 2)), /incomplete/);
assert.throws(() => parseMarketplace(make([first, first], 2400)), /incomplete/);
assert.throws(() => parseMarketplace(make([first.replace(' uses"', ' views"')], 1200)), /format changed/);
assert.throws(() => parseMarketplace('<html>Upstream unavailable</html>'), /catalog unavailable/);
const many = Array.from({ length: 8 }, (_, i) => card('s-' + i, String(i), 1));
assert.equal(parseMarketplace(make(many, 8)).top.length, 5);
if (process.argv[2]) {
  const snapshot = parseMarketplace(readFileSync(process.argv[2], 'utf8'));
  assert(snapshot.count > 0 && snapshot.total >= snapshot.top.reduce((sum, s) => sum + s.uses, 0));
}
console.log('Agensi: parser, ranking, empty state and bad-data rejection passed.');
