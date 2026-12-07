/**
 * Escape a value for RFC-4180 CSV output and trigger browser download.
 */
export function exportToCsv(filename, rows, columns) {
  if (!Array.isArray(rows) || rows.length === 0) return false;

  const cols =
    columns && columns.length > 0
      ? columns
      : Object.keys(rows[0]).map((key) => ({ key, label: key }));

  const escapeCell = (val) => {
    const str = val === null || val === undefined ? "" : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = cols.map((c) => escapeCell(c.label)).join(",");
  const lines = rows.map((row) =>
    cols.map((c) => escapeCell(row[c.key])).join(",")
  );

  const csv = [header, ...lines].join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
