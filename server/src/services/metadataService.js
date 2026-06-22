const config = require('../config');
const { titleize } = require('../utils/fieldUtils');

// Mock metadata definitions for local testing
const MOCK_METADATA = {
  User: [
    { name: 'userId', label: 'User ID', type: 'string' },
    { name: 'displayName', label: 'Display Name', type: 'string' },
    { name: 'department', label: 'Department', type: 'string' },
    { name: 'location', label: 'Location', type: 'string' },
    { name: 'businessUnit', label: 'Business Unit', type: 'string' },
    { name: 'salary', label: 'Salary', type: 'numeric' },
    { name: 'compensation', label: 'Total Compensation', type: 'numeric' },
    { name: 'employeeStatus', label: 'Status', type: 'string' }
  ],
  Position: [
    { name: 'positionId', label: 'Position ID', type: 'string' },
    { name: 'positionTitle', label: 'Position Title', type: 'string' },
    { name: 'department', label: 'Department', type: 'string' },
    { name: 'location', label: 'Location', type: 'string' },
    { name: 'businessUnit', label: 'Business Unit', type: 'string' },
    { name: 'costCenter', label: 'Cost Center', type: 'string' },
    { name: 'headcount', label: 'Headcount', type: 'numeric' },
    { name: 'salaryBand', label: 'Salary Band', type: 'numeric' }
  ],
  JobInfo: [
    { name: 'jobCode', label: 'Job Code', type: 'string' },
    { name: 'jobTitle', label: 'Job Title', type: 'string' },
    { name: 'department', label: 'Department', type: 'string' },
    { name: 'employeeClass', label: 'Employee Class', type: 'string' },
    { name: 'payGrade', label: 'Pay Grade', type: 'string' },
    { name: 'weeklyHours', label: 'Weekly Hours', type: 'numeric' },
    { name: 'lastModified', label: 'Last Modified Date', type: 'date' }
  ],
  Employment: [
    { name: 'employmentId', label: 'Employment ID', type: 'string' },
    { name: 'userId', label: 'User ID', type: 'string' },
    { name: 'startDate', label: 'Start Date', type: 'date' },
    { name: 'endDate', label: 'End Date', type: 'date' },
    { name: 'serviceYears', label: 'Service Years', type: 'numeric' },
    { name: 'eligibleForRehire', label: 'Eligible for Rehire', type: 'boolean' }
  ],
  Department: [
    { name: 'deptId', label: 'Department ID', type: 'string' },
    { name: 'deptName', label: 'Department Name', type: 'string' },
    { name: 'costCenter', label: 'Cost Center', type: 'string' },
    { name: 'budget', label: 'Budget', type: 'numeric' },
    { name: 'active', label: 'Active Status', type: 'boolean' }
  ],
  Compensation: [ // Forbidden - should be hidden automatically
    { name: 'compensationId', label: 'Comp ID', type: 'string' },
    { name: 'baseSalary', label: 'Base Salary', type: 'numeric' },
    { name: 'bonus', label: 'Bonus', type: 'numeric' }
  ],
  Candidate: [ // Not Found - should be hidden automatically
    { name: 'candidateId', label: 'Candidate ID', type: 'string' },
    { name: 'firstName', label: 'First Name', type: 'string' },
    { name: 'lastName', label: 'Last Name', type: 'string' }
  ],
  Performance: [
    { name: 'reviewId', label: 'Review ID', type: 'string' },
    { name: 'rating', label: 'Rating', type: 'numeric' },
    { name: 'comments', label: 'Comments', type: 'string' },
    { name: 'reviewDate', label: 'Review Date', type: 'date' },
    { name: 'completed', label: 'Completed', type: 'boolean' }
  ],
  Goal: [
    { name: 'goalId', label: 'Goal ID', type: 'string' },
    { name: 'title', label: 'Title', type: 'string' },
    { name: 'weight', label: 'Weight', type: 'numeric' },
    { name: 'probability', label: 'Probability', type: 'numeric' },
    { name: 'status', label: 'Status', type: 'string' },
    { name: 'dueDate', label: 'Due Date', type: 'date' }
  ]
};

// Memory Cache for OData Metadata
let cachedEntities = null;
let cachedMetadataMap = null;
let lastCacheTime = null;
const CACHE_LIFETIME = 15 * 60 * 1000; // 15 minutes cache

// Helper to check attributes in XML tags
function getAttribute(tag, attrName) {
  const match = new RegExp(`${attrName}="([^"]*?)"`).exec(tag);
  return match ? match[1] : null;
}

// Map OData types to UI categories
function mapODataType(odataType) {
  const numericTypes = [
    'edm.int16', 'edm.int32', 'edm.int64',
    'edm.double', 'edm.single', 'edm.decimal',
    'edm.byte', 'edm.sbyte'
  ];
  const dateTypes = ['edm.datetime', 'edm.datetimeoffset', 'edm.time'];
  const booleanTypes = ['edm.boolean'];

  const typeLower = String(odataType || '').toLowerCase();

  if (numericTypes.includes(typeLower)) return 'numeric';
  if (dateTypes.includes(typeLower)) return 'date';
  if (booleanTypes.includes(typeLower)) return 'boolean';
  return 'string';
}

// Fetch OData endpoint with basic authentication
async function fetchOData(url) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), config.sap.timeoutMs);

  try {
    const authHeader = `Basic ${Buffer.from(`${config.sap.username}:${config.sap.password}`).toString('base64')}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: authHeader,
        Accept: 'application/xml, application/json, */*'
      },
      signal: controller.signal
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

// Concurrency-limited parallel execution helper
async function mapConcurrently(items, limit, fn) {
  const results = [];
  const executing = [];
  for (const item of items) {
    const p = Promise.resolve().then(() => fn(item));
    results.push(p);
    if (limit <= items.length) {
      const e = p.then(() => executing.splice(executing.indexOf(e), 1));
      executing.push(e);
      if (executing.length >= limit) {
        await Promise.race(executing);
      }
    }
  }
  return Promise.all(results);
}

// XML Metadata Parser
function parseMetadataXml(xml) {
  const entityTypeBlocks = xml.split('</EntityType>');
  const typesMap = {};

  for (const block of entityTypeBlocks) {
    const match = /<EntityType\s+([^>]*?)>/.exec(block);
    if (!match) continue;
    
    const typeTag = match[0];
    const typeName = getAttribute(typeTag, 'Name');
    if (!typeName) continue;

    const fields = [];
    const propertyRegex = /<Property\s+([^>]*?)\/?>/g;
    let propMatch;
    
    while ((propMatch = propertyRegex.exec(block)) !== null) {
      const propTag = propMatch[0];
      const name = getAttribute(propTag, 'Name');
      const type = getAttribute(propTag, 'Type');
      const label = getAttribute(propTag, 'sap:label') || titleize(name);
      
      if (name && type) {
        fields.push({
          name,
          label,
          type: mapODataType(type)
        });
      }
    }
    typesMap[typeName] = fields;
  }

  const entitySetRegex = /<EntitySet\s+([^>]*?)\/?>/g;
  let setMatch;
  const entities = [];

  while ((setMatch = entitySetRegex.exec(xml)) !== null) {
    const setTag = setMatch[0];
    const name = getAttribute(setTag, 'Name');
    let entityType = getAttribute(setTag, 'EntityType');
    const label = getAttribute(setTag, 'sap:label') || titleize(name);

    if (name && entityType) {
      // OData EntityType attribute is typically namespace-qualified, e.g. "SFOData.User"
      const typeParts = entityType.split('.');
      const resolvedTypeName = typeParts[typeParts.length - 1];

      entities.push({
        name,
        label,
        typeName: resolvedTypeName
      });
    }
  }

  // Build final mapping
  const metadataMap = {};
  const entityList = [];

  for (const entity of entities) {
    const fields = typesMap[entity.typeName] || [];
    metadataMap[entity.name] = fields;
    entityList.push({
      name: entity.name,
      label: entity.label
    });
  }

  return { entityList, metadataMap };
}

// Validate if an OData EntitySet is accessible
async function validateAccessibility(entityName) {
  if (config.sap.useMockData) {
    // Simulate accessibility checks in mock mode
    // Hide 'Compensation' and 'Candidate' to prove that validation works
    if (entityName === 'Compensation' || entityName === 'Candidate') {
      console.log(`[Mock Meta] Access Denied for entity: ${entityName}`);
      return false;
    }
    return MOCK_METADATA.hasOwnProperty(entityName);
  }

  if (!config.sap.baseUrl || !config.sap.username || !config.sap.password) {
    return false;
  }

  const baseUrl = config.sap.baseUrl.replace(/\/$/, '');
  const url = `${baseUrl}/odata/v2/${entityName}?$format=json&$top=1`;

  try {
    const response = await fetchOData(url);
    if (response.ok) {
      console.log(`[Meta API] Entity ${entityName} is accessible (200 OK)`);
      return true;
    } else {
      console.warn(`[Meta API] Entity ${entityName} failed access check (status ${response.status})`);
      return false;
    }
  } catch (error) {
    console.error(`[Meta API] Entity ${entityName} access check error:`, error.message);
    return false;
  }
}

// Load and cache all accessible entities and fields schema
async function loadMetadata() {
  const now = Date.now();
  if (cachedEntities && cachedMetadataMap && lastCacheTime && (now - lastCacheTime) < CACHE_LIFETIME) {
    return { entities: cachedEntities, metadataMap: cachedMetadataMap };
  }

  console.log('[Meta API] Loading OData metadata...');
  
  if (config.sap.useMockData) {
    // Generate mock metadata list
    const allMockEntities = Object.keys(MOCK_METADATA).map(name => ({
      name,
      label: titleize(name)
    }));

    // Filter by accessibility
    const accessibilityChecks = await Promise.all(
      allMockEntities.map(async (entity) => {
        const isAccessible = await validateAccessibility(entity.name);
        return { entity, isAccessible };
      })
    );

    const accessibleEntities = accessibilityChecks
      .filter(check => check.isAccessible)
      .map(check => check.entity);

    cachedEntities = accessibleEntities;
    cachedMetadataMap = MOCK_METADATA;
    lastCacheTime = now;

    return { entities: cachedEntities, metadataMap: cachedMetadataMap };
  }

  // Real SAP SuccessFactors logic
  if (!config.sap.baseUrl) {
    throw new Error('SAP base URL is not configured.');
  }

  const baseUrl = config.sap.baseUrl.replace(/\/$/, '');
  const metadataUrl = `${baseUrl}/odata/v2/$metadata`;

  const response = await fetchOData(metadataUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch metadata XML from SuccessFactors: ${response.status}`);
  }

  const xmlContent = await response.text();
  const { entityList, metadataMap } = parseMetadataXml(xmlContent);

  // Validate accessibility of all parsed entities in batches of 10
  console.log(`[Meta API] Validating accessibility for ${entityList.length} entities...`);
  
  const validationResults = await mapConcurrently(entityList, 10, async (entity) => {
    const isAccessible = await validateAccessibility(entity.name);
    return { entity, isAccessible };
  });

  const accessibleEntities = validationResults
    .filter(res => res.isAccessible)
    .map(res => res.entity);

  cachedEntities = accessibleEntities;
  cachedMetadataMap = metadataMap;
  lastCacheTime = now;

  console.log(`[Meta API] Found ${accessibleEntities.length} accessible entities out of ${entityList.length} total.`);

  return { entities: cachedEntities, metadataMap: cachedMetadataMap };
}

async function getAvailableEntities() {
  const { entities } = await loadMetadata();
  return entities;
}

async function getEntityMetadata(entityName) {
  const { metadataMap } = await loadMetadata();
  const fields = metadataMap[entityName];
  if (!fields) {
    throw new Error(`Entity metadata for "${entityName}" not found or unauthorized.`);
  }
  return fields;
}

module.exports = {
  getAvailableEntities,
  getEntityMetadata,
  validateAccessibility,
  loadMetadata
};
