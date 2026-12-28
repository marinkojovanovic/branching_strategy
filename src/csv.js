const COLUMNS = ['id', 'title', 'done'];

// TODO(csv_export): escaping za zareze, navodnike i nove redove.
export function toCsv(items) {
  const rows = items.map((item) => COLUMNS.map((col) => String(item[col])).join(','));
  return [COLUMNS.join(','), ...rows].join('\n') + '\n';
}
