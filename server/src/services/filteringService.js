/**
 * Generically filter records based on a global search query and column-specific filters.
 *
 * @param {Array<Object>} records The array of records to filter.
 * @param {string} searchQuery A global search string.
 * @param {Object} columnFilters An object containing specific column filter pairs, e.g. { department: 'Finance' }.
 * @returns {Array<Object>} The filtered array of records.
 */
function filter(records, searchQuery = '', columnFilters = {}) {
  if (!Array.isArray(records)) {
    return [];
  }

  const normalizedSearch = String(searchQuery).trim().toLowerCase();

  return records.filter((record) => {
    // 1. Global Search Match
    const globalMatch =
      !normalizedSearch ||
      Object.values(record || {}).some((val) =>
        String(val ?? '').toLowerCase().includes(normalizedSearch)
      );

    if (!globalMatch) {
      return false;
    }

    // 2. Column Filters Match
    const columnMatch = Object.entries(columnFilters || {}).every(([fieldName, filterValue]) => {
      const val = String(filterValue || '').trim();
      if (!val) {
        return true; // No filter for this field
      }

      const recordValue = String(record?.[fieldName] ?? '').toLowerCase();
      return recordValue.includes(val.toLowerCase());
    });

    return columnMatch;
  });
}

module.exports = {
  filter,
};
