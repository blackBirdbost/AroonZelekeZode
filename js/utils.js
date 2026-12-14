function getRating(pct) {
  const n = Number(pct);
  if (Number.isNaN(n)) return "Needs Improvement";
  if (n >= 90) return "Excellent";
  if (n >= 80) return "Very Good";
  if (n >= 65) return "Good";
  if (n >= 50) return "Fair";
  return "Needs Improvement";
}

function formatDateShort(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString();
}

function formatDateTimeShort(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString();
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}
