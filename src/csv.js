const COLUMNS = ['id', 'text', 'priority', 'done'];

// RFC 4180: polje sa zarezom, navodnikom ili novim redom ide pod navodnike,
// a navodnici unutar polja se dupliraju.
function escapeField(value) {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(items) {
  const rows = items.map((item) => COLUMNS.map((col) => escapeField(item[col] ?? '')).join(','));
  return [COLUMNS.join(','), ...rows].join('\n') + '\n';
}
