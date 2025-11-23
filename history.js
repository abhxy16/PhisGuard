/**
 * PhishGuard Defender - History Page Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  loadReports();

  document.getElementById('clearBtn').addEventListener('click', clearReports);
  document.getElementById('exportBtn').addEventListener('click', exportReports);
});

/**
 * Loads and displays reports
 */
async function loadReports() {
  const result = await chrome.storage.local.get('reports');
  const reports = result.reports || [];

  // Update stats
  document.getElementById('totalReports').textContent = reports.length;
  const highRiskCount = reports.filter(r => r.analysis.riskScore >= 70).length;
  document.getElementById('highRiskSites').textContent = highRiskCount;

  // Display reports
  if (reports.length === 0) {
    document.getElementById('emptyState').style.display = 'block';
    document.getElementById('reportsList').style.display = 'none';
  } else {
    document.getElementById('emptyState').style.display = 'none';
    const reportsList = document.getElementById('reportsList');
    reportsList.style.display = 'block';
    reportsList.innerHTML = reports.map(report => createReportHTML(report)).join('');
  }
}

/**
 * Creates HTML for a single report
 */
function createReportHTML(report) {
  const analysis = report.analysis.urlAnalysis || report.analysis;
  const score = analysis.riskScore || 0;
  const date = new Date(report.reportedAt);
  
  let riskClass = 'low';
  let riskLabel = 'Low Risk';
  
  if (score >= 70) {
    riskClass = 'high';
    riskLabel = 'High Risk';
  } else if (score >= 40) {
    riskClass = 'medium';
    riskLabel = 'Medium Risk';
  }

  return `
    <div class="report-item">
      <div class="report-header">
        <div class="report-url">
          <h3>${escapeHTML(report.url)}</h3>
          <div class="timestamp">
            Reported: ${date.toLocaleString()}
          </div>
        </div>
        <div class="risk-badge ${riskClass}">
          ${riskLabel} (${score}/100)
        </div>
      </div>
      ${analysis.risks && analysis.risks.length > 0 ? `
        <div class="report-risks">
          <h4>Issues Detected:</h4>
          <ul>
            ${analysis.risks.map(risk => `<li>${escapeHTML(risk)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
    </div>
  `;
}

/**
 * Clears all reports
 */
async function clearReports() {
  if (confirm('Are you sure you want to clear all reports?')) {
    await chrome.storage.local.set({ reports: [] });
    loadReports();
  }
}

/**
 * Exports reports as JSON
 */
async function exportReports() {
  const result = await chrome.storage.local.get('reports');
  const reports = result.reports || [];
  
  if (reports.length === 0) {
    alert('No reports to export');
    return;
  }

  const dataStr = JSON.stringify(reports, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `phishguard-reports-${Date.now()}.json`;
  link.click();
  
  URL.revokeObjectURL(url);
}

/**
 * Escapes HTML to prevent XSS
 */
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
