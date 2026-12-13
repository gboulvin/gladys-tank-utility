import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createTankUtilityClient } from '../src/tankUtility.js';
import { createTankService, LOW_LEVEL_TRIGGER } from '../src/devices/index.js';
import { buildTankDevice } from '../src/devices/tank.js';
import { normalizeConfig } from '../src/config.js';
import { createFakeFetch, credentials } from './helpers.js';

const config = normalizeConfig({ ...credentials });

function setup(level) {
  const data = { abc: { name: 'Garden', lastReading: { tank: level, temperature: 40 } } };
  const { fetch } = createFakeFetch({ tanks: data });
  const service = createTankService({ client: createTankUtilityClient({ fetchImpl: fetch }) });
  return { data, service, gladys: createFakeGladys() };
}

test('Gladys accepts the discovered tanks, with every column it needs', async () => {
  const { service, gladys } = setup(50);
  await service.discover(gladys, config);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  for (const feature of buildTankDevice(gladys, service.tanks[0]).features) {
    assert.ok(feature.name && Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the polled device declares the one-minute Gladys poll', () => {
  const { gladys } = setup(50);
  const device = buildTankDevice(gladys, { id: 'abc', name: 'Garden' });
  assert.equal(device.should_poll, true);
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
});

test('a refresh publishes the level and the temperature', async () => {
  const { service, gladys } = setup(50);
  await service.refresh(gladys, config);
  const published = gladys.fake.states.map((s) => s.state);
  assert.ok(published.includes(50) && published.includes(40));
});

test('the poller reads at the configured interval', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const { service, gladys } = setup(50);
  assert.equal(await service.poll(gladys, config), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await service.poll(gladys, config), false);
  t.mock.timers.tick(3600 * 1000);
  assert.equal(await service.poll(gladys, config), true);
});

test('low_level fires once when the level crosses the threshold, not at the first read', async () => {
  const { data, service, gladys } = setup(25);
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first reading only records the level');
  data.abc.lastReading.tank = 15;
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const event = gladys.fake.sceneEvents[0];
  assert.equal(event.key, LOW_LEVEL_TRIGGER);
  assert.equal(event.data.level, 15);
  assert.equal(event.data.tank_name, 'Garden');
  assert.equal(event.data.device, gladys.externalIds('tank', 'abc').device);
  data.abc.lastReading.tank = 10;
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'no new event while it stays low');
});
