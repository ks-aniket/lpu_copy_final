const express = require('express');
const { getAvailableEntities, getEntityMetadata } = require('../services/metadataService');
const { fetchRecords, fetchFromUrl } = require('../services/odataService');
const { filter } = require('../services/filteringService');
const { aggregate } = require('../services/aggregationService');
const config = require('../config');

const router = express.Router();

// List all accessible entities
router.get('/entities', async (request, response, next) => {
  try {
    const entities = await getAvailableEntities();
    return response.json({ entities });
  } catch (error) {
    next(error);
  }
});

// Retrieve schema metadata for a specific entity
router.get('/metadata/:entityName', async (request, response, next) => {
  try {
    const { entityName } = request.params;
    const fields = await getEntityMetadata(entityName);
    return response.json({ entityName, fields });
  } catch (error) {
    next(error);
  }
});

// Fetch an arbitrary URL (used to proxy SuccessFactors OData endpoints)
router.get('/fetch', async (request, response, next) => {
  try {
    const { url } = request.query;
    if (!url) {
      return response.status(400).json({ message: 'Query parameter "url" is required.' });
    }

    // Basic validation of URL shape
    try {
      new URL(url);
    } catch (err) {
      return response.status(400).json({ message: 'Invalid URL.' });
    }

    if (!config.sap.baseUrl) {
      return response.status(400).json({ message: 'SAP base URL is not configured on the server.' });
    }

    const base = config.sap.baseUrl.replace(/\/$/, '');
    if (!url.startsWith(base)) {
      return response.status(403).json({ message: 'URL is not allowed.' });
    }

    const data = await fetchFromUrl(url);
    return response.json({
      url,
      data,
      source: config.sap.useMockData ? 'mock' : 'sap-successfactors',
      fetchedAt: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// Retrieve data records and metadata fields for a specific entity
router.get('/:objectName', async (request, response, next) => {
  try {
    const { objectName } = request.params;

    if (!objectName || typeof objectName !== 'string') {
      return response.status(400).json({ message: 'Object name is required.' });
    }

    const records = await fetchRecords(objectName);
    const fields = await getEntityMetadata(objectName);

    // Optional query parameters for server-side processing
    const { search, groupBy, aggregation, numericField } = request.query;
    
    let processedRecords = records;
    if (search) {
      processedRecords = filter(processedRecords, search);
    }

    let aggregated = null;
    if (groupBy && aggregation) {
      aggregated = aggregate(processedRecords, { groupByField: groupBy, aggregation, numericField });
    }

    return response.json({
      objectName,
      count: records.length,
      fields,
      records,
      filteredRecordsCount: processedRecords.length,
      aggregated,
      source: config.sap.useMockData ? 'mock' : 'sap-successfactors',
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;