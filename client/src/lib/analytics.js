export function isNumericValue(value) {
  return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
}

export function titleize(fieldName = '') {
  return fieldName
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (character) => character.toUpperCase());
}

export function getFieldOptions(fields) {
  return [...fields].sort((left, right) => {
    if (left.type !== right.type) {
      return left.type === 'string' ? -1 : 1;
    }

    return left.label.localeCompare(right.label);
  });
}

export function buildColumnFilters(fields) {
  return fields.reduce((accumulator, field) => {
    accumulator[field.name] = '';
    return accumulator;
  }, {});
}

export function filterRecords(records, searchQuery, columnFilters) {
  const normalizedSearch = searchQuery.trim().toLowerCase();

  return records.filter((record) => {
    const globalMatch =
      !normalizedSearch ||
      Object.values(record).some((value) => String(value ?? '').toLowerCase().includes(normalizedSearch));

    const columnMatch = Object.entries(columnFilters).every(([fieldName, filterValue]) => {
      if (!filterValue.trim()) {
        return true;
      }

      return String(record[fieldName] ?? '').toLowerCase().includes(filterValue.toLowerCase());
    });

    return globalMatch && columnMatch;
  });
}

export function paginateRecords(records, page, rowsPerPage) {
  const safePage = Math.max(page, 1);
  const start = (safePage - 1) * rowsPerPage;

  return records.slice(start, start + rowsPerPage);
}

export function aggregateRecords(records, { groupByField, aggregation, numericField }) {
  if (!groupByField) {
    return [];
  }

  const summaryMap = new Map();

  records.forEach((record) => {
    const rawGroupValue = record[groupByField];
    const groupValue = rawGroupValue === null || rawGroupValue === undefined || rawGroupValue === '' ? 'Unassigned' : String(rawGroupValue);

    if (!summaryMap.has(groupValue)) {
      summaryMap.set(groupValue, { category: groupValue, count: 0, sum: 0, sumCount: 0 });
    }

    const bucket = summaryMap.get(groupValue);
    bucket.count += 1;

    if (aggregation !== 'Count' && numericField && isNumericValue(record[numericField])) {
      const value = Number(record[numericField]);
      bucket.sum += value;
      bucket.sumCount += 1;
    }
  });

  return Array.from(summaryMap.values()).map((bucket) => {
    if (aggregation === 'Sum') {
      return { category: bucket.category, value: bucket.sum };
    }

    if (aggregation === 'Average') {
      return { category: bucket.category, value: bucket.sumCount ? bucket.sum / bucket.sumCount : 0 };
    }

    return { category: bucket.category, value: bucket.count };
  });
}

export function getUniqueCategoryCount(summaryData) {
  return summaryData.length;
}

export function suggestChartType(summaryData) {
  return getUniqueCategoryCount(summaryData) < 6 ? 'Pie' : 'Bar';
}

export function resolveChartType(chartType, summaryData) {
  return chartType === 'Auto' ? suggestChartType(summaryData) : chartType;
}

export function getChartTitle({ groupByField, aggregation, numericField }) {
  const aggregationLabel = aggregation || 'Count';
  const groupLabel = titleize(groupByField || 'field');

  if (aggregationLabel === 'Count') {
    return `${aggregationLabel} by ${groupLabel}`;
  }

  return `${aggregationLabel} of ${titleize(numericField || 'value')} by ${groupLabel}`;
}

export function getSummaryColumns(summaryData) {
  return [
    { key: 'category', label: 'Category' },
    { key: 'value', label: 'Value' },
  ];
}

export function formatNumber(value) {
  return Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });
}

export function formatCellValue(value) {
  if (isNumericValue(value)) {
    return formatNumber(value);
  }

  return String(value ?? '-');
}