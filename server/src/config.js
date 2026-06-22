const dotenv = require('dotenv');

dotenv.config();

function getBoolean(value, fallback = false) {
  if (value === undefined) {
    return fallback;
  }

  return ['true', '1', 'yes', 'on'].includes(String(value).toLowerCase());
}

function buildSapUsername() {
  const explicitUsername = process.env.SAP_USERNAME || '';
  const userId = process.env.SAP_USER_ID || '';
  const companyId = process.env.SAP_COMPANY_ID || '';

  if (explicitUsername) {
    return explicitUsername;
  }

  if (userId && companyId) {
    return `${userId}@${companyId}`;
  }

  return '';
}

module.exports = {
  port: Number(process.env.PORT || 4000),
  sap: {
    baseUrl: process.env.SAP_BASE_URL || '',
    username: buildSapUsername(),
    password: process.env.SAP_PASSWORD || '',
    useMockData: getBoolean(process.env.SAP_USE_MOCK_DATA, true),
    timeoutMs: Number(process.env.SAP_TIMEOUT_MS || 15000),
  },
};