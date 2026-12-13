// -----------------------------------------------------------------------------
// Tank Utility cloud API client (https://data.tankutility.com).
//
// Three calls are enough: a token (HTTP Basic with the account credentials),
// the list of the tank ids, and one tank with its last reading. The token is
// kept in memory only and renewed when the API refuses it. Credentials and
// tokens are never logged.
// -----------------------------------------------------------------------------

const BASE_URL = 'https://data.tankutility.com/api';
const REQUEST_TIMEOUT_MS = 20_000;

export class TankUtilityError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'TankUtilityError';
    this.status = status;
  }
}

/**
 * @param {{ fetchImpl?: typeof fetch }} [options] `fetchImpl` lets the tests
 *   run without any network.
 */
export function createTankUtilityClient({ fetchImpl = globalThis.fetch } = {}) {
  let token = null;
  let tokenOwner = null;

  async function request(url, init) {
    const response = await fetchImpl(url, {
      ...init,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new TankUtilityError(`Tank Utility answered HTTP ${response.status}`, response.status);
    }
    return response.json();
  }

  async function login({ username, password }) {
    if (!username || !password) {
      throw new TankUtilityError('Missing Tank Utility username or password', 401);
    }
    const basic = Buffer.from(`${username}:${password}`).toString('base64');
    const body = await request(`${BASE_URL}/getToken`, {
      headers: { Authorization: `Basic ${basic}` },
    });
    if (!body?.token) {
      throw new TankUtilityError('Tank Utility returned no token', 401);
    }
    token = body.token;
    tokenOwner = `${username}:${password}`;
  }

  // Authenticated GET, renewing the token once when it was refused.
  async function authenticatedGet(path, credentials) {
    if (!token || tokenOwner !== `${credentials.username}:${credentials.password}`) {
      await login(credentials);
    }
    try {
      return await request(`${BASE_URL}${path}?token=${encodeURIComponent(token)}`);
    } catch (err) {
      if (err.status !== 401 && err.status !== 403) {
        throw err;
      }
      await login(credentials);
      return request(`${BASE_URL}${path}?token=${encodeURIComponent(token)}`);
    }
  }

  return {
    /** Resolves the normalized tanks of the account, last reading included. */
    async fetchTanks(credentials) {
      const list = await authenticatedGet('/devices', credentials);
      const tanks = [];
      for (const id of list?.devices ?? []) {
        const { device } = await authenticatedGet(
          `/devices/${encodeURIComponent(id)}`,
          credentials,
        );
        tanks.push(normalizeTank(id, device));
      }
      return tanks;
    },
  };
}

/**
 * Keep what the integration uses. `level` is a percentage of the capacity,
 * `temperature` is in °F (as the API gives it), both `null` when the sensor
 * has not reported yet.
 */
export function normalizeTank(id, device = {}) {
  const reading = device.lastReading ?? {};
  const level = Number(reading.tank);
  const temperature = Number(reading.temperature);
  return {
    id: String(id),
    name: device.name || `Tank ${id}`,
    level: reading.tank === undefined || !Number.isFinite(level) ? null : level,
    temperature:
      reading.temperature === undefined || !Number.isFinite(temperature) ? null : temperature,
    capacity: Number(device.capacity) || null,
    readingTime: reading.time_iso ?? null,
  };
}
