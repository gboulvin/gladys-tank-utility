// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered per
// key by index.js. Fields arrive resolved; the handler returns the declared
// scalar `outputs`. Throwing fails this action only.
//
// The scene TRIGGER (`low_level`) is the other direction: it is fired by the
// tank service (src/devices/index.js) with `publishSceneEvent`. An action
// never fires an event itself, or a scene bound to it would loop.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { tankService } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the cloud now instead of waiting for the next poll.
  async refresh_tanks(gladys, { config, service = tankService }) {
    logger.info('Scene action refresh_tanks');
    const tanks = await service.refresh(gladys, config);
    const levels = tanks.map((tank) => tank.level).filter((level) => level !== null);
    return {
      tank_count: tanks.length,
      // -1 when no tank reported a level, a scene author can gate on it.
      lowest_level: levels.length > 0 ? Math.min(...levels) : -1,
    };
  },
};
