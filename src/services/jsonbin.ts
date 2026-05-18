const BASE_URL = 'https://api.jsonbin.io/v3';

function getCredentials(): { binId: string; apiKey: string } | null {
  const binId = localStorage.getItem('esperanza:jsonbin_bin_id');
  const apiKey = localStorage.getItem('esperanza:jsonbin_api_key');
  if (!binId || !apiKey) return null;
  return { binId, apiKey };
}

export function setJsonBinCredentials(binId: string, apiKey: string): void {
  localStorage.setItem('esperanza:jsonbin_bin_id', binId);
  localStorage.setItem('esperanza:jsonbin_api_key', apiKey);
}

export function hasJsonBinCredentials(): boolean {
  return !!getCredentials();
}

export async function pushToJsonBin(data: Record<string, unknown>): Promise<void> {
  const creds = getCredentials();
  if (!creds) return;
  await fetch(`${BASE_URL}/b/${creds.binId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Master-Key': creds.apiKey,
    },
    body: JSON.stringify(data),
  });
}

export async function pullFromJsonBin(): Promise<Record<string, unknown> | null> {
  const creds = getCredentials();
  if (!creds) return null;
  const res = await fetch(`${BASE_URL}/b/${creds.binId}/latest`, {
    headers: { 'X-Master-Key': creds.apiKey },
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.record ?? null;
}

export async function createJsonBin(initialData: Record<string, unknown>, apiKey: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/b`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Master-Key': apiKey,
      'X-Bin-Name': 'esperanza-sync',
      'X-Bin-Private': 'true',
    },
    body: JSON.stringify(initialData),
  });
  const json = await res.json();
  return json.metadata.id;
}

export function buildSyncPayload(): Record<string, unknown> {
  const keys = [
    'esperanza:users',
    'esperanza:progress',
    'esperanza:vocab',
    'esperanza:letters',
  ];
  const payload: Record<string, unknown> = {
    version: '1.0',
    lastSync: new Date().toISOString(),
  };
  for (const key of keys) {
    const val = localStorage.getItem(key);
    if (val) {
      try {
        payload[key] = JSON.parse(val);
      } catch {
        payload[key] = val;
      }
    }
  }
  return payload;
}

export function applyRemotePayload(payload: Record<string, unknown>): void {
  const keys = [
    'esperanza:users',
    'esperanza:progress',
    'esperanza:vocab',
    'esperanza:letters',
  ];
  for (const key of keys) {
    if (payload[key]) {
      localStorage.setItem(key, JSON.stringify(payload[key]));
    }
  }
}
