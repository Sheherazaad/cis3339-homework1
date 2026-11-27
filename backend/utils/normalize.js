// Helpers that turn raw request values into clean, comparable strings.

function cleanString(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

// "  cis   3339 " -> "CIS 3339"
function normalizeCourseId(value) {
  return cleanString(value).replace(/\s+/g, ' ').toUpperCase();
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { cleanString, normalizeCourseId, escapeRegex };
