// Plain text for one error log entry, to paste into a support chat or ticket.
export function errorReportText(e, { withTrace = false } = {}) {
  const lines = [
    `${e.reference} · ${e.kind_label} (${e.status_code})`,
    `When: ${new Date(e.created_at).toLocaleString()}`,
    `Request: ${e.method} ${e.path}${e.query ? `?${e.query}` : ""}`,
    `User: ${e.user_label || "Not signed in"}`,
    e.portal ? `Portal: ${e.portal}` : null,
    e.error_type ? `Error: ${e.error_type}` : null,
    `Message: ${e.message || "(none)"}`,
  ].filter(Boolean);
  if (withTrace && e.trace) lines.push("", "Trace:", e.trace);
  return lines.join("\n");
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
