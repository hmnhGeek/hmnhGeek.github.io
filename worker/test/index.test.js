import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

const SITE = 'https://hmnhgeek.github.io';
const pick = (response) => ({ AI: { run: async () => ({ response }) } });
const ok = pick(' current\n');
const ask = (body, env = ok, origin = SITE, method = 'POST') =>
  worker.fetch(new Request('https://w.test/', {
    method, headers: { Origin: origin }, body: method === 'POST' ? body : undefined,
  }), env);
const q = JSON.stringify({ question: 'Where does Himanshu work?' });

test('returns only the chosen id', async () => {
  const res = await ask(q);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { id: 'current' });
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), SITE);
});
test('never passes model text through', async () => {
  for (const text of ['NONE', 'Here is a long story', 'current and more', '', undefined]) {
    assert.deepEqual(await (await ask(q, pick(text))).json(), { id: null });
  }
});
test('rejects other origins', async () => assert.equal((await ask(q, ok, 'https://evil.test')).status, 403));
test('handles preflight', async () => assert.equal((await ask(null, ok, SITE, 'OPTIONS')).status, 204));
test('rejects bad and long input', async () => {
  assert.equal((await ask('nope')).status, 400);
  assert.equal((await ask(JSON.stringify({ question: 'a'.repeat(301) }))).status, 400);
  assert.equal((await ask('a'.repeat(2001))).status, 413);
});
test('rate limits without calling the model', async () => {
  let calls = 0;
  const env = { AI: { run: async () => { calls++; return {}; } }, LIMITER: { limit: async () => ({ success: false }) } };
  assert.equal((await ask(q, env)).status, 429);
  assert.equal(calls, 0);
});
test('reports an exhausted or failing model', async () => {
  const env = { AI: { run: async () => { throw new Error('quota'); } } };
  assert.equal((await ask(q, env)).status, 503);
});
