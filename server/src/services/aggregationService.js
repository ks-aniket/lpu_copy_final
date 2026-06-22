/**
 * Generically aggregate records based on a Group By field, Aggregation type, and Numeric Field.
 *
 * @param {Array<Object>} records The array of records to aggregate.
 * @param {Object} options Configuration parameters.
 * @param {string} options.groupByField The field name to group the categories by.
 * @param {string} options.aggregation The aggregation function: 'Count', 'Sum', or 'Average'.
 * @param {string} [options.numericField] The numeric field to aggregate (required for Sum/Average).
 * @returns {Array<Object>} Array of aggregated results, containing { category, value }.
 */
function aggregate(records, { groupByField, aggregation = 'Count', numericField }) {
  if (!Array.isArray(records) || !groupByField) {
    return [];
  }

  const summaryMap = new Map();

  records.forEach((record) => {
    if (!record) return;

    const rawGroupValue = record[groupByField];
    const groupValue =
      rawGroupValue === null || rawGroupValue === undefined || rawGroupValue === ''
        ? 'Unassigned'
        : String(rawGroupValue);

    if (!summaryMap.has(groupValue)) {
      summaryMap.set(groupValue, { category: groupValue, count: 0, sum: 0, sumCount: 0 });
    }

    const bucket = summaryMap.get(groupValue);
    bucket.count += 1;

    // Aggregating numeric values
    if (aggregation !== 'Count' && numericField) {
      const rawVal = record[numericField];
      const numVal = Number(rawVal);
      if (rawVal !== null && rawVal !== undefined && rawVal !== '' && !Number.isNaN(numVal)) {
        bucket.sum += numVal;
        bucket.sumCount += 1;
      }
    }
  });

  return Array.from(summaryMap.values()).map((bucket) => {
    let finalValue = 0;

    if (aggregation === 'Sum') {
      finalValue = bucket.sum;
    } else if (aggregation === 'Average') {
      finalValue = bucket.sumCount > 0 ? bucket.sum / bucket.sumCount : 0;
    } else {
      finalValue = bucket.count;
    }

    return {
      category: bucket.category,
      value: Number(finalValue.toFixed(2)), // Format to max 2 decimals for consistency
    };
  });
}

module.exports = {
  aggregate,
};
