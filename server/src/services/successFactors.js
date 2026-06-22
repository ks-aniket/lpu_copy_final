const { getMockRecords } = require('./mockData');
const { normalizeRecord } = require('../utils/fieldUtils');
const config = require('../config');

function buildEndpoint(objectName) {
  const baseUrl = config.sap.baseUrl.replace(/\/$/, '');
  return `${baseUrl}/odata/v2/${objectName}?$format=json&$top=200`;
}

async function fetchFromSuccessFactors(objectName) {
  const endpoint = buildEndpoint(objectName);
  return fetchFromUrl(endpoint);
}

async function fetchWithTimeout(url) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), config.sap.timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Basic ${Buffer.from(`${config.sap.username}:${config.sap.password}`).toString('base64')}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`SAP SuccessFactors request failed with status ${response.status}`);
    }

    return response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fetch an arbitrary URL (used to proxy SuccessFactors OData endpoints).
 * Only allows URLs starting with the configured SAP base URL to avoid SSRF.
 */
async function fetchFromUrl(url) {
  if (!config.sap.baseUrl) {
    throw new Error('SAP base URL is not configured.');
  }

  const base = config.sap.baseUrl.replace(/\/$/, '');
  if (!url.startsWith(base)) {
    throw new Error('Requested URL is not allowed.');
  }

  if (!config.sap.username || !config.sap.password) {
    throw new Error('SAP SuccessFactors credentials are missing.');
  }

  const payload = await fetchWithTimeout(url);

  const records = payload?.d?.results || payload?.results;
  if (Array.isArray(records)) {
    return records.map(normalizeRecord);
  }

  // If payload does not contain OData results, return the raw payload
  return payload;
}

async function fetchRecords(objectName) {
  if (config.sap.useMockData) {
    return getMockRecords(objectName).map(normalizeRecord);
  }

  if (!config.sap.baseUrl || !config.sap.username || !config.sap.password) {
    throw new Error('SAP SuccessFactors credentials are missing. Enable mock mode or set the SAP environment variables.');
  }

  return fetchFromSuccessFactors(objectName);
}

module.exports = {
  fetchRecords,
};