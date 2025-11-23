/**
 * PhishGuard Defender - Popup Script
 */

document.addEventListener('DOMContentLoaded', async () => {

  // --- Demo Mode Toggle Setup ---
  const demoToggle = document.getElementById('demoToggle');
  async function loadDemoMode() {
    chrome.storage.local.get(['demoMode'], (res) => {
      const enabled = res && res.demoMode === true;
      demoToggle.checked = enabled;
    });
  }
  demoToggle.addEventListener('change', () => {
    const enabled = demoToggle.checked === true;
    chrome.storage.local.set({ demoMode: enabled }, () => {
      showNotification(enabled ? 'Demo Mode ON' : 'Demo Mode OFF');
    });
  });
  // Load initial state
  loadDemoMode();

  const loadingEl = document.getElementById('loading');
  const contentEl = document.getElementById('content');
  const riskScoreEl = document.getElementById('riskScore');
  const riskCircleEl = document.getElementById('riskCircle');
  const riskLabelEl = document.getElementById('riskLabel');
  const risksListEl = document.getElementById('risksList');
  const risksSectionEl = document.getElementById('risksSection');
  const recommendationsListEl = document.getElementById('recommendationsList');
  const reportBtn = document.getElementById('reportBtn');
  const historyBtn = document.getElementById('historyBtn');

  try {
    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab || !tab.id) {
      showError('Unable to analyze this page');
      return;
    }

    // Skip chrome:// and extension URLs
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      showInfo('This page cannot be analyzed');
      return;
    }

    // Get analysis from background script
    chrome.runtime.sendMessage(
      { action: 'getAnalysis', tabId: tab.id },
      (analysis) => {
        loadingEl.style.display = 'none';
        contentEl.style.display = 'block';

        if (analysis) {
          displayAnalysis(analysis, tab.url);
        } else {
          showInfo('No analysis available yet');
        }
      }
    );

    // Report button
    reportBtn.addEventListener('click', () => {
      chrome.runtime.sendMessage(
        { action: 'getAnalysis', tabId: tab.id },
        (analysis) => {
          if (analysis) {
            chrome.runtime.sendMessage(
              { action: 'reportSite', url: tab.url, analysis },
              (response) => {
                if (response.success) {
                  showNotification('Site reported successfully');
                }
              }
            );
          }
        }
      );
    });

    // History button
    historyBtn.addEventListener('click', () => {
      chrome.tabs.create({ url: 'history.html' });
    });

  } catch (error) {
    console.error('Error in popup:', error);
    showError('An error occurred');
  }
});

/**
 * Displays the analysis results
 */
function displayAnalysis(analysis, url) {
  const riskScoreEl = document.getElementById('riskScore');
  const riskCircleEl = document.getElementById('riskCircle');
  const riskLabelEl = document.getElementById('riskLabel');
  const risksListEl = document.getElementById('risksList');
  const risksSectionEl = document.getElementById('risksSection');
  const statusSectionEl = document.getElementById('statusSection');

  const score = analysis.riskScore || 0;
  riskScoreEl.textContent = score;

  // Update risk level styling
  if (score >= 70) {
    riskCircleEl.className = 'risk-circle danger';
    riskLabelEl.className = 'risk-label danger';
    riskLabelEl.textContent = '⚠️ High Risk';
  } else if (score >= 40) {
    riskCircleEl.className = 'risk-circle warning';
    riskLabelEl.className = 'risk-label warning';
    riskLabelEl.textContent = '⚡ Moderate Risk';
  } else {
    riskCircleEl.className = 'risk-circle safe';
    riskLabelEl.className = 'risk-label safe';
    riskLabelEl.textContent = '✓ Safe';
  }

  // Display risks
  if (analysis.risks && analysis.risks.length > 0) {
    risksSectionEl.style.display = 'block';
    statusSectionEl.style.display = 'none';
    risksListEl.innerHTML = analysis.risks
      .map(risk => `<li>${risk}</li>`)
      .join('');
  } else {
    risksSectionEl.style.display = 'none';
    statusSectionEl.innerHTML = `
      <div class="status-item">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
        <span>No security issues detected</span>
      </div>
    `;
  }

  // Update recommendations based on risk level
  const recommendationsListEl = document.getElementById('recommendationsList');
  if (score >= 70) {
    recommendationsListEl.innerHTML = `
      <li>🚫 Do not enter any personal information on this site</li>
      <li>🔙 Leave this page immediately</li>
      <li>📱 Contact the official organization directly if needed</li>
      <li>🛡️ Consider reporting this site to authorities</li>
    `;
  } else if (score >= 40) {
    recommendationsListEl.innerHTML = `
      <li>⚠️ Exercise extreme caution on this site</li>
      <li>🔍 Verify the URL carefully before proceeding</li>
      <li>🔒 Ensure the connection is secure (HTTPS)</li>
      <li>💳 Avoid entering payment information</li>
    `;
  } else {
    recommendationsListEl.innerHTML = `
      <li>✓ This page appears safe</li>
      <li>🔒 Always verify URLs before entering sensitive data</li>
      <li>📧 Be cautious of unexpected emails with links</li>
      <li>🛡️ Keep PhishGuard enabled for continuous protection</li>
    `;
  }
}

/**
 * Shows error message
 */
function showError(message) {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('content').innerHTML = `
    <div style="text-align: center; padding: 40px 20px;">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#dc3545" stroke-width="2" style="margin-bottom: 16px;">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="15" y1="9" x2="9" y2="15"></line>
        <line x1="9" y1="9" x2="15" y2="15"></line>
      </svg>
      <p style="color: #dc3545; font-weight: 600;">${message}</p>
    </div>
  `;
  document.getElementById('content').style.display = 'block';
}

/**
 * Shows info message
 */
function showInfo(message) {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('content').innerHTML = `
    <div style="text-align: center; padding: 40px 20px;">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#667eea" stroke-width="2" style="margin-bottom: 16px;">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="16" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12.01" y2="8"></line>
      </svg>
      <p style="color: #666; font-weight: 600;">${message}</p>
    </div>
  `;
  document.getElementById('content').style.display = 'block';
}

/**
 * Shows notification
 */
function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: #28a745;
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 1000;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}
