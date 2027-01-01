const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const config = require('../vercel.json');

test('Vercel entry exports an app with an idle pool and serves the frontend locally', async t => {
  // This test runs in its own process. No database query is needed.
  process.env.VERCEL = '1';
  process.env.DATABASE_URL = 'postgresql://example.invalid/portfolio_db';
  const app = require('../src/app');
  const pool = app.locals.pool;
  t.after(() => pool.end());
  assert.equal(pool.options.connectionString === process.env.DATABASE_URL, true);
  assert.equal(pool.totalCount, 0);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  assert.deepEqual(config.rewrites, [{ source: '/', destination: '/index.html' }]);
  for (const path of ['/', '/index.html', '/style.css', '/app.js', '/stack.svg']) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    const body = await response.text();
    assert.doesNotMatch(body, /localhost|127\.0\.0\.1|DATABASE_URL/);
    if (path === '/app.js') assert.match(body, /fetch\('\/api\/projects'/);
  }
  assert.equal(pool.totalCount, 0);
});
