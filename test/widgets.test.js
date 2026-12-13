import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { TANK_LEVELS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { createTankService } from '../src/devices/index.js';
import { createTankUtilityClient } from '../src/tankUtility.js';
import { normalizeConfig } from '../src/config.js';
import { createFakeFetch, credentials } from './helpers.js';

const config = normalizeConfig({ ...credentials });
const widget = WIDGETS[TANK_LEVELS_WIDGET];

async function setup(tanks) {
  const { fetch } = createFakeFetch({ tanks });
  const service = createTankService({ client: createTankUtilityClient({ fetchImpl: fetch }) });
  const gladys = createFakeGladys();
  await service.refresh(gladys, config);
  return { service, gladys };
}

const getContent = ({ service, gladys }) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config, service });

test('the widget shows a gauge per tank and is rendered exactly as sent', async () => {
  const ctx = await setup({
    a: { name: 'A', lastReading: { tank: 10, temperature: 1 } },
    b: { name: 'B', lastReading: { tank: 80, temperature: 1 } },
  });
  const content = await getContent(ctx);
  assert.deepEqual(validateWidgetContent(content), []);
  const gauges = content.components.filter((c) => c.type === 'gauge');
  assert.equal(gauges.length, 2);
  assert.equal(gauges[0].color, 'danger', 'a tank below the threshold is flagged');
  assert.equal(gauges[1].color, 'success');
});

test('the widget is valid with no tank yet', async () => {
  const ctx = await setup({});
  assert.deepEqual(validateWidgetContent(await getContent(ctx)), []);
});

test('the refresh button reads the cloud again', async () => {
  const ctx = await setup({ a: { name: 'A', lastReading: { tank: 50, temperature: 1 } } });
  const message = await widget.action(ctx.gladys, {
    actionKey: 'refresh',
    config,
    service: ctx.service,
  });
  assert.match(message.en, /1 tank/);
  await assert.rejects(widget.action(ctx.gladys, { actionKey: 'nope', config }));
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  const keys = [];
  gladys.requestWidgetRefresh = (key) => keys.push(key);
  refreshWidgets(gladys);
  assert.deepEqual(keys, Object.keys(WIDGETS));
});
