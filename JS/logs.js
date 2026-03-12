document.addEventListener("DOMContentLoaded", () => {
  const logsBody = document.getElementById("logsBody");
  const logsStatus = document.getElementById("logsStatus");
  const refreshBtn = document.getElementById("refreshLogs");

  refreshBtn.addEventListener("click", loadLogs);
  loadLogs();

  async function loadLogs() {
    logsStatus.textContent = "Loading logs...";

    try {
      const response = await fetch("/api/logs?limit=200");
      if (!response.ok) {
        throw new Error("Unable to fetch logs");
      }

      const data = await response.json();
      const logs = data.logs || [];

      logsBody.innerHTML = "";

      if (!logs.length) {
        logsStatus.textContent = "No logs yet. Start calculating from Home tab.";
        return;
      }

      logsStatus.textContent = `${logs.length} log(s) found.`;

      logs.forEach((log) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${log.id}</td>
          <td>${escapeHtml(log.deed_type || "-")}</td>
          <td>${escapeHtml(log.calculated_by || "-")}</td>
          <td>${escapeHtml(log.gender || "-")}</td>
          <td><pre>${escapeHtml(JSON.stringify(log.inputs || {}, null, 2))}</pre></td>
          <td><pre>${escapeHtml(JSON.stringify(log.results || {}, null, 2))}</pre></td>
          <td>${escapeHtml(log.created_at || "-")}</td>
        `;
        logsBody.appendChild(row);
      });
    } catch (error) {
      logsStatus.textContent = "Could not load logs right now.";
      console.error(error);
    }
  }
});

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
