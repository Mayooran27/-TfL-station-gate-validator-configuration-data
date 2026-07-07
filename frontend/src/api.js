const BASE = '/api';

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export function fetchDevices(params) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
  ).toString();
  return getJSON(`${BASE}/devices?${qs}`);
}

export function fetchSummary() {
  return getJSON(`${BASE}/summary`);
}

export function fetchStations() {
  return getJSON(`${BASE}/meta/stations`);
}

export function fetchDeviceCategories() {
  return getJSON(`${BASE}/meta/device-types`);
}
