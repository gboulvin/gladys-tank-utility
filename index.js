// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration.
//
// Role of this file: wire the SDK to the Tank Utility service (src/devices/).
// It holds no business logic: it registers the handlers BEFORE connect(), then
// connects and publishes the tanks of the account.
//
// The SDK reads the environment provided by the Gladys supervisor
// (GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN, GLADYS_INTEGRATION_SELECTOR).
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { ACTIONS } from './src/actions.js';
import { normalizeConfig } from './src/config.js';
import { tankService } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

// Without credentials there is nothing to read: stay quiet instead of failing.
const hasCredentials = () => Boolean(config.username && config.password);

// Discovery: Gladys asks for the list of devices (the tanks of the account).
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the tanks');
  if (!hasCredentials()) {
    await gladys.publishDiscoveredDevices([]);
    return;
  }
  await tankService.discover(gladys, config);
});

// Polling: Gladys polls the tanks once a minute, the service reads the cloud
// at the interval chosen in the config. One read serves every tank.
gladys.onPoll(async (device) => {
  if (!hasCredentials()) {
    return;
  }
  if (!(await tankService.poll(gladys, config))) {
    logger.debug(`onPoll skipped (not due) for ${device.external_id}`);
  }
});

// Manifest actions: buttons of the Configuration screen.
for (const [actionKey, handler] of Object.entries(ACTIONS)) {
  gladys.onAction(actionKey, () => handler(gladys, { config }));
}

// Scene actions (the scene trigger needs no handler: the service fires it).
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

// Dashboard widgets: Gladys pulls the content and relays the button taps.
for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, config }),
    );
  }
}

// Report whether the cloud answers, shown in the Configuration screen.
async function syncFromCloud() {
  if (!hasCredentials()) {
    await gladys.setConnectionStatus(false, {
      en: 'Enter your Tank Utility username and password.',
      fr: "Renseignez l'identifiant et le mot de passe Tank Utility.",
      de: 'Geben Sie Benutzername und Passwort von Tank Utility ein.',
      es: 'Introduzca el usuario y la contraseña de Tank Utility.',
    });
    return;
  }
  try {
    await tankService.discover(gladys, config);
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    // The error holds an HTTP status, never the credentials.
    logger.error('Tank Utility read failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Tank Utility refused the connection, check your credentials.',
        fr: 'Tank Utility a refusé la connexion, vérifiez vos identifiants.',
        de: 'Tank Utility hat die Verbindung abgelehnt, prüfen Sie Ihre Zugangsdaten.',
        es: 'Tank Utility rechazó la conexión, compruebe sus credenciales.',
      })
      .catch(() => {});
  }
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await syncFromCloud();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await syncFromCloud();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

// The SDK disconnects cleanly and exits with code 0 on SIGTERM/SIGINT.
gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Tank Utility integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
