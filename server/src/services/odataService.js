const config = require('../config');
const { normalizeRecord } = require('../utils/fieldUtils');
const { getMockRecords } = require('./mockData');
const { getEntityMetadata } = require('./metadataService');

// Fetch with AbortController timeout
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
      throw new Error(`SuccessFactors OData request failed with status ${response.status}`);
    }

    return response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

// Fetch OData records for any entity
async function fetchRecords(entityName) {
  if (config.sap.useMockData) {
    // If it's User or Position, use the predefined mock data.
    if (entityName === 'User' || entityName === 'Position') {
      return getMockRecords(entityName).map(normalizeRecord);
    }

    // Otherwise, generate mock data dynamically based on the entity metadata
    const fields = await getEntityMetadata(entityName);
    const generated = [];
    const count = 10;
    
    for (let i = 1; i <= count; i++) {
      const record = {};
      fields.forEach(field => {
        if (field.type === 'numeric') {
          // Adjust numeric generation based on field name
          if (field.name.toLowerCase().includes('salary') || field.name.toLowerCase().includes('band') || field.name.toLowerCase().includes('budget')) {
            record[field.name] = 1200000 + (i * 125000);
          } else if (field.name.toLowerCase().includes('hour')) {
            record[field.name] = 35 + (i % 3) * 2.5;
          } else if (field.name.toLowerCase().includes('year')) {
            record[field.name] = i;
          } else if (field.name.toLowerCase().includes('headcount')) {
            record[field.name] = 1 + (i % 2);
          } else if (field.name.toLowerCase().includes('rating')) {
            record[field.name] = 3.0 + (i % 3) * 0.5;
          } else {
            record[field.name] = i * 10;
          }
        } else if (field.type === 'date') {
          const date = new Date();
          date.setDate(date.getDate() - i * 45);
          record[field.name] = date.toISOString().split('T')[0];
        } else if (field.type === 'boolean') {
          record[field.name] = i % 2 !== 0;
        } else {
          // string field
          if (field.name.toLowerCase().includes('id') || field.name.toLowerCase().includes('code')) {
            record[field.name] = `${entityName.slice(0, 3).toUpperCase()}-${100 + i}`;
          } else if (field.name.toLowerCase().includes('title') || field.name.toLowerCase().includes('name')) {
            record[field.name] = `${entityName} Specialist ${i}`;
          } else if (field.name.toLowerCase().includes('dept') || field.name.toLowerCase().includes('department')) {
            record[field.name] = i % 2 === 0 ? 'Engineering' : 'Finance';
          } else if (field.name.toLowerCase().includes('loc') || field.name.toLowerCase().includes('location')) {
            record[field.name] = i % 3 === 0 ? 'Bengaluru' : (i % 3 === 1 ? 'Pune' : 'Mumbai');
          } else if (field.name.toLowerCase().includes('unit')) {
            record[field.name] = i % 2 === 0 ? 'Product Engineering' : 'Global Finance';
          } else if (field.name.toLowerCase().includes('status')) {
            record[field.name] = i % 5 === 0 ? 'Leave' : 'Active';
          } else {
            record[field.name] = `Sample ${field.label} ${i}`;
          }
        }
      });
      generated.push(record);
    }
    return generated.map(normalizeRecord);
  }

  // Real OData endpoint fetching
  if (!config.sap.baseUrl || !config.sap.username || !config.sap.password) {
    throw new Error('SAP SuccessFactors credentials are missing.');
  }

  const baseUrl = config.sap.baseUrl.replace(/\/$/, '');
  const url = `${baseUrl}/odata/v2/${entityName}?$format=json&$top=200`;

  const payload = await fetchWithTimeout(url);
  const records = payload?.d?.results || payload?.results;

  if (Array.isArray(records)) {
    return records.map(normalizeRecord);
  }

  return [];
}

// Proxy fetch for an arbitrary URL (with validation)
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

  return payload;
}

module.exports = {
  fetchRecords,
  fetchFromUrl,
};
