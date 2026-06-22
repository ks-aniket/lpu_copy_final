function titleize(fieldName) {
  return fieldName
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (character) => character.toUpperCase());
}

function isNumericValue(value) {
  return value !== null && value !== '' && !Number.isNaN(Number(value));
}

function deriveFields(records) {
  const fieldNames = new Set();

  records.forEach((record) => {
    Object.keys(record || {}).forEach((fieldName) => fieldNames.add(fieldName));
  });

  return Array.from(fieldNames).map((fieldName) => {
    const sampleValues = records
      .map((record) => record?.[fieldName])
      .filter((value) => value !== null && value !== undefined && value !== '');
    const numericCount = sampleValues.filter(isNumericValue).length;

    return {
      name: fieldName,
      label: titleize(fieldName),
      type: sampleValues.length > 0 && numericCount === sampleValues.length ? 'number' : 'string',
    };
  });
}

function normalizeRecord(record) {
  if (!record || typeof record !== 'object') {
    return {};
  }

  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, value === undefined ? null : value]),
  );
}

module.exports = {
  deriveFields,
  normalizeRecord,
  titleize,
};