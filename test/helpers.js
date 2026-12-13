// Fake Tank Utility cloud: a `fetch` replacement, so no test touches the network.
export function createFakeFetch({ tanks, status = 200 }) {
  const calls = [];
  async function fakeFetch(url, init = {}) {
    calls.push({ url: String(url), init });
    const path = new URL(url).pathname;
    if (status !== 200) {
      return { ok: false, status, json: async () => ({}) };
    }
    if (path === '/api/getToken') {
      return { ok: true, status: 200, json: async () => ({ token: 'tok' }) };
    }
    if (path === '/api/devices') {
      return { ok: true, status: 200, json: async () => ({ devices: Object.keys(tanks) }) };
    }
    const id = path.split('/').pop();
    return { ok: true, status: 200, json: async () => ({ device: tanks[id] }) };
  }
  return { fetch: fakeFetch, calls };
}

export const credentials = { username: 'me@example.com', password: 'secret' };
