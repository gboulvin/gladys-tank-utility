// -----------------------------------------------------------------------------
// The "propane tank" device: one per tank of the Tank Utility account.
// The platform id is the tank id given by the cloud, never its (editable) name.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'tank';

const FEATURE = { LEVEL: 'level', TEMPERATURE: 'temperature' };

export function tankIds(gladys, tank) {
  return gladys.externalIds(DEVICE_TYPE, tank.id);
}

export function levelFeatureId(gladys, tank) {
  return tankIds(gladys, tank).feature(FEATURE.LEVEL);
}

/** Discovery payload of one tank. */
export function buildTankDevice(gladys, tank) {
  const ids = tankIds(gladys, tank);
  return {
    name: tank.name,
    external_id: ids.device,
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Level',
        external_id: ids.feature(FEATURE.LEVEL),
        category: DEVICE_FEATURE_CATEGORIES.LEVEL_SENSOR,
        type: DEVICE_FEATURE_TYPES.LEVEL_SENSOR.LIQUID_LEVEL_PERCENT,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Temperature',
        external_id: ids.feature(FEATURE.TEMPERATURE),
        category: DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
        // The API reports °F: Gladys converts to the user's unit.
        unit: DEVICE_FEATURE_UNITS.FAHRENHEIT,
        min: -60,
        max: 150,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}

/** States to publish for the tanks that reported a value. */
export function buildStates(gladys, tanks) {
  const states = [];
  for (const tank of tanks) {
    const ids = tankIds(gladys, tank);
    if (tank.level !== null) {
      states.push({ device_feature_external_id: ids.feature(FEATURE.LEVEL), state: tank.level });
    }
    if (tank.temperature !== null) {
      states.push({
        device_feature_external_id: ids.feature(FEATURE.TEMPERATURE),
        state: tank.temperature,
      });
    }
  }
  return states;
}
