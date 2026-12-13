import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTankUtilityClient, normalizeTank } from '../src/tankUtility.js';
import { createFakeFetch, credentials } from './helpers.js';

const tanks = {
  abc: {
    name: 'Garden',
    capacity: 500,
    lastReading: { tank: 62, temperature: 41.5, time_iso: 'x' },
  },
  def: { name: 'Barn' },
};

test('fetchTanks logs in with Basic auth and normalizes every tank', async () => {
  const { fetch, calls } = createFakeFetch({ tanks });
  const client = createTankUtilityClient({ fetchImpl: fetch });
  const result = await client.fetchTanks(credentials);
  assert.equal(result.length, 2);
  assert.deepEqual(result[0], {
    id: 'abc',
    name: 'Garden',
    level: 62,
    temperature: 41.5,
    capacity: 500,
    readingTime: 'x',
  });
  assert.equal(result[1].level, null, 'a tank that never reported has no level');
  assert.match(calls[0].init.headers.Authorization, /^Basic /);
});

test('the token is reused between two reads', async () => {
  const { fetch, calls } = createFakeFetch({ tanks });
  const client = createTankUtilityClient({ fetchImpl: fetch });
  await client.fetchTanks(credentials);
  await client.fetchTanks(credentials);
  assert.equal(calls.filter((call) => call.url.includes('getToken')).length, 1);
});

test('a refused login throws an error without the credentials', async () => {
  const { fetch } = createFakeFetch({ tanks, status: 401 });
  const client = createTankUtilityClient({ fetchImpl: fetch });
  await assert.rejects(client.fetchTanks(credentials), (err) => {
    assert.equal(err.status, 401);
    assert.ok(!err.message.includes(credentials.password));
    return true;
  });
});

test('missing credentials fail before any request', async () => {
  const { fetch, calls } = createFakeFetch({ tanks });
  const client = createTankUtilityClient({ fetchImpl: fetch });
  await assert.rejects(client.fetchTanks({ username: '', password: '' }));
  assert.equal(calls.length, 0);
});

test('normalizeTank names an unnamed tank after its id', () => {
  assert.equal(normalizeTank('zz', {}).name, 'Tank zz');
});
