// -----------------------------------------------------------------------------
// Dashboard widget: the level of every propane tank, live from the published
// states, plus a button to read the cloud now.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { tankService } from './devices/index.js';
import { levelFeatureId } from './devices/tank.js';

const logger = createLogger({ name: 'widgets' });

export const TANK_LEVELS_WIDGET = 'tank_levels';
const ACTIONS = { REFRESH: 'refresh' };

// The widget budget is limited: the first tanks are enough for a tile.
const MAX_TANKS = 6;

export const WIDGETS = {
  [TANK_LEVELS_WIDGET]: {
    async get(gladys, { config, service = tankService }) {
      logger.debug(`onWidgetGet <- ${TANK_LEVELS_WIDGET}`);
      const components = service.tanks.slice(0, MAX_TANKS).map((tank) => ({
        type: 'gauge',
        label: tank.name,
        device_feature: levelFeatureId(gladys, tank),
        min: 0,
        max: 100,
        unit: '%',
        color:
          tank.level !== null && tank.level < config.low_level_threshold
            ? WIDGET_COLORS.DANGER
            : WIDGET_COLORS.SUCCESS,
      }));
      if (components.length === 0) {
        components.push({
          type: 'status',
          items: [
            {
              label: { en: 'Tanks', fr: 'Cuves', de: 'Tanks', es: 'Depósitos' },
              value: {
                en: 'None yet',
                fr: 'Aucune pour le moment',
                de: 'Noch keine',
                es: 'Ninguno todavía',
              },
              color: WIDGET_COLORS.NEUTRAL,
            },
          ],
        });
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      return { ttl_seconds: 600, components };
    },

    async action(gladys, { actionKey, config, service = tankService }) {
      logger.info(`onWidgetAction <- ${TANK_LEVELS_WIDGET}.${actionKey}`);
      if (actionKey !== ACTIONS.REFRESH) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      const tanks = await service.refresh(gladys, config);
      return {
        en: `${tanks.length} tank(s) refreshed.`,
        fr: `${tanks.length} cuve(s) actualisée(s).`,
        de: `${tanks.length} Tank(s) aktualisiert.`,
        es: `${tanks.length} depósito(s) actualizado(s).`,
      };
    },
  },
};

/**
 * Freshness nudge: ask the core to re-pull every widget NOW instead of waiting
 * for the content TTL. Fire-and-forget, dropped while disconnected.
 */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
