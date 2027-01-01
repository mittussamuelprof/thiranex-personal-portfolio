const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const configure = require('../src/configure');
const initialize = require('../src/setup');

// Inject a fake query function so tests cannot touch a real database.
async function request(t, query) {
  const app = express();
  configure(app, { query });
  const server = app.listen(0, '127.0.0.1');
  await require('node:events').once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  return path => fetch('http://127.0.0.1:' + server.address().port + path);
}

test('health checks the intended database and reports ready', async t => {
  const get = await request(t, async sql => {
    assert.match(sql, /current_database\(\) = 'portfolio_db'/);
    return { rows: [{ ready: true }] };
  });
  const response = await get('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('health fails for a different database', async t => {
  const get = await request(t, async () => ({ rows: [{ ready: false }] }));
  assert.equal((await get('/api/health')).status, 503);
});

test('projects returns ordered public fields and ignores query parameters', async t => {
  const rows = [{ id: 1, title: 'Example', description: 'Sample', status: 'Planned',
    technologies: ['SQL'], github_url: null, live_demo_url: null }];
  const get = await request(t, async sql => {
    assert.match(sql, /FROM public.projects ORDER BY id$/);
    assert.doesNotMatch(sql, /\*|untrusted/);
    return { rows };
  });
  const response = await get('/api/projects?sort=untrusted');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), rows);
});

test('an empty table returns an empty list', async t => {
  const get = await request(t, async () => ({ rows: [] }));
  assert.deepEqual(await (await get('/api/projects')).json(), []);
});

test('database errors do not disclose internal details', async t => {
  const get = await request(t, async () => { throw new Error('private detail'); });
  for (const [path, status] of [['/api/health', 503], ['/api/projects', 500]]) {
    const response = await get(path);
    assert.equal(response.status, status);
    assert.doesNotMatch(await response.text(), /private detail|stack/i);
  }
});

test('serves the frontend and keeps environment and server files private', async t => {
  const get = await request(t, async () => assert.fail('Unexpected query'));
  const home = await get('/');
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-security-policy'), /default-src 'self'/);
  assert.match(await home.text(), /Mittu S Samuel/);
  for (const path of ['/.env', '/src/database.js', '/sql/schema.sql', '/api/missing']) {
    assert.equal((await get(path)).status, 404);
  }
});

test('setup refuses the wrong database before starting a transaction', async () => {
  const calls = [];
  await assert.rejects(initialize({ query: async sql => {
    calls.push(sql);
    return { rows: [{ name: 'other' }] };
  } }), /Wrong database/);
  assert.deepEqual(calls, ['SELECT current_database() AS name']);
});

test('setup rolls back if seeding fails', async () => {
  const calls = [];
  await assert.rejects(initialize({ query: async sql => {
    calls.push(sql);
    if (sql.includes('INSERT INTO')) throw new Error('insert failed');
    return { rows: [{ name: 'portfolio_db' }] };
  } }), /insert failed/);
  assert.equal(calls.at(-1), 'ROLLBACK');
  assert.ok(!calls.includes('COMMIT'));
});
