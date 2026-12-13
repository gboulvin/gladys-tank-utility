// -----------------------------------------------------------------------------
// Tank service: reads the Tank Utility cloud, keeps the last tanks seen, and
// turns them into discovered devices, states and `low_level` scene events.
// index.js, the scene actions and the widget share one instance.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES, createLogger } from '@gladysassistant/integration-sdk';
import { createTankUtilityClient } from '../tankUtility.js';
import { buildStates, buildTankDevice, tankIds } from './tank.js';

const logger = createLogger({ name: 'tanks' });

export const LOW_LEVEL_TRIGGER = 'low_level';
export const SCENE_TRIGGER_KEYS = [LOW_LEVEL_TRIGGER];

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 3600 s interval does not slip to 3660 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

export function createTankService({ client = createTankUtilityClient() } = {}) {
  let tanks = [];
  let lastRead;
  // Last level seen per tank, to fire the trigger once per crossing.
  const previousLevels = new Map();

  async function refresh(gladys, config) {
    tanks = await client.fetchTanks(config);
    lastRead = Date.now();
    await gladys.publishStates(buildStates(gladys, tanks));
    await fireLowLevelEvents(gladys, config);
    return tanks;
  }

  // One event per TRANSITION below the threshold, never one per poll. The
  // first reading after a start only records the level: with no previous
  // value, a restart would re-fire a crossing the user already knows.
  async function fireLowLevelEvents(gladys, config) {
    for (const tank of tanks) {
      if (tank.level === null) {
        continue;
      }
      const previous = previousLevels.get(tank.id);
      previousLevels.set(tank.id, tank.level);
      const crossed =
        previous !== undefined &&
        previous >= config.low_level_threshold &&
        tank.level < config.low_level_threshold;
      if (!crossed) {
        continue;
      }
      try {
        await gladys.publishSceneEvent(LOW_LEVEL_TRIGGER, {
          device: tankIds(gladys, tank).device,
          level: tank.level,
          tank_name: tank.name,
        });
      } catch (err) {
        logger.error('low_level event publication failed', err);
      }
    }
  }

  return {
    get tanks() {
      return tanks;
    },

    refresh,

    /** Poll dispatcher: reads the cloud at the interval chosen in the config. */
    async poll(gladys, config) {
      if (
        lastRead !== undefined &&
        Date.now() - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
      ) {
        return false;
      }
      await refresh(gladys, config);
      return true;
    },

    /** Read the account and publish its tanks as discovered devices. */
    async discover(gladys, config) {
      await refresh(gladys, config);
      await gladys.publishDiscoveredDevices(tanks.map((tank) => buildTankDevice(gladys, tank)));
      return tanks;
    },
  };
}

export const tankService = createTankService();
