// -----------------------------------------------------------------------------
// Manifest actions: the buttons of the Configuration screen. The message
// resolved by a handler is displayed under the button.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { tankService } from './devices/index.js';

const logger = createLogger({ name: 'actions' });

export const ACTIONS = {
  async test_connection(gladys, { config, service = tankService }) {
    logger.info('Action test_connection -> live request to Tank Utility');
    const tanks = await service.refresh(gladys, config);
    return {
      en: `Connection OK: ${tanks.length} tank(s) found.`,
      fr: `Connexion OK : ${tanks.length} cuve(s) trouvée(s).`,
      de: `Verbindung OK: ${tanks.length} Tank(s) gefunden.`,
      es: `Conexión correcta: ${tanks.length} depósito(s) encontrado(s).`,
    };
  },
};
