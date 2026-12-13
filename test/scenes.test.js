import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { ACTIONS } from '../src/actions.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { createTankService } from '../src/devices/index.js';
import { createTankUtilityClient } from '../src/tankUtility.js';
import { normalizeConfig } from '../src/config.js';
import { createFakeFetch, credentials } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ ...credentials });

function setup(tanks) {
  const { fetch } = createFakeFetch({ tanks });
  return createTankService({ client: createTankUtilityClient({ fetchImpl: fetch }) });
}

test('refresh_tanks returns exactly the declared outputs', async () => {
  const service = setup({
    a: { name: 'A', lastReading: { tank: 70, temperature: 1 } },
    b: { name: 'B', lastReading: { tank: 30, temperature: 1 } },
  });
  const outputs = await SCENE_ACTIONS.refresh_tanks(createFakeGladys(), { config, service });
  assert.deepEqual(outputs, { tank_count: 2, lowest_level: 30 });
  const declared = manifest.scene_actions
    .find((a) => a.key === 'refresh_tanks')
    .outputs.map((o) => o.key);
  assert.deepEqual(Object.keys(outputs).sort(), declared.sort());
});

test('refresh_tanks reports -1 when no tank has reported', async () => {
  const outputs = await SCENE_ACTIONS.refresh_tanks(createFakeGladys(), {
    config,
    service: setup({ a: { name: 'A' } }),
  });
  assert.equal(outputs.lowest_level, -1);
});

test('test_connection counts the tanks in four languages', async () => {
  const message = await ACTIONS.test_connection(createFakeGladys(), {
    config,
    service: setup({ a: { name: 'A' } }),
  });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /1/);
  }
});

test('the low_level event data matches the declared variables', async () => {
  const gladys = createFakeGladys();
  const data = { a: { name: 'A', lastReading: { tank: 30, temperature: 1 } } };
  const { fetch } = createFakeFetch({ tanks: data });
  const service = createTankService({ client: createTankUtilityClient({ fetchImpl: fetch }) });
  await service.refresh(gladys, config);
  data.a.lastReading.tank = 5;
  await service.refresh(gladys, config);
  const trigger = manifest.scene_triggers.find((t) => t.key === 'low_level');
  const variables = trigger.variables.map((v) => v.key);
  for (const key of Object.keys(gladys.fake.sceneEvents[0].data)) {
    assert.ok(key === 'device' || variables.includes(key), `undeclared variable ${key}`);
  }
});
