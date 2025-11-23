/**
 * PhishGuard Defender - Content Script
 * Scans page content for phishing indicators and displays warnings
 */

let warningDisplayed = false;
let pageAnalysis = null;

/**
 * Scans the current page for phishing indicators
 */
function scanPage() {
  const risks = [];
  let contentRiskScore = 0;

  // Check for password fields
  const passwordFields = document.querySelectorAll('input[type="password"]');
  const hasPasswordField = passwordFields.length > 0;

  // Check for forms
  const forms = document.querySelectorAll('form');
  const formCount = forms.length;

  // Check for hidden inputs
  const hiddenInputs = document.querySelectorAll('input[type="hidden"]');
  const suspiciousHidden = Array.from(hiddenInputs).filter(input => {
    const name = (input.name || '').toLowerCase();
    const id = (input.id || '').toLowerCase();
    return name.includes('card') || name.includes('ssn') || name.includes('password') ||
           id.includes('card') || id.includes('ssn') || id.includes('password');
  });

  if (suspiciousHidden.length > 0) {
    risks.push(`${suspiciousHidden.length} suspicious hidden input(s) detected`);
    contentRiskScore += 25;
  }

  // Check for external form submissions
  const externalForms = Array.from(forms).filter(form => {
    const action = form.action;
    if (!action) return false;
    try {
      const actionUrl = new URL(action, window.location.href);
      return actionUrl.hostname !== window.location.hostname;
    } catch {
      return false;
    }
  });

  if (externalForms.length > 0) {
    risks.push(`${externalForms.length} form(s) submitting to external sites`);
    contentRiskScore += 30;
  }

  // Check for mixed content
  const insecureResources = Array.from(document.querySelectorAll('img, script, link')).filter(el => {
    const src = el.src || el.href;
    return src && src.startsWith('http://');
  });

  const mixedContent = window.location.protocol === 'https:' && insecureResources.length > 0;
  if (mixedContent) {
    risks.push('Mixed content: Insecure resources on secure page');
    contentRiskScore += 20;
  }

  // Check for suspicious keywords in page text
  const bodyText = document.body.innerText.toLowerCase();
  const suspiciousKeywords = [
    'verify your account', 'account suspended', 'confirm your identity',
    'unusual activity', 'click here immediately', 'urgent action required',
    'verify payment', 'confirm payment', 'your account will be closed',
    'suspended account', 'limited time', 'act now', 'security alert'
  ];

  const foundKeywords = suspiciousKeywords.filter(kw => bodyText.includes(kw));
  if (foundKeywords.length >= 2) {
    risks.push(`${foundKeywords.length} phishing phrases detected`);
    contentRiskScore += foundKeywords.length * 8;
  }

  // Check for fake login buttons/links
  const loginElements = Array.from(document.querySelectorAll('a, button')).filter(el => {
    const text = el.innerText.toLowerCase();
    return text.includes('login') || text.includes('sign in') || text.includes('log in');
  });

  // Check for suspicious event listeners (potential keyloggers)
  const inputFields = document.querySelectorAll('input');
  let suspiciousListeners = 0;
  inputFields.forEach(input => {
    const listeners = getEventListeners(input);
    if (listeners && (listeners.keypress || listeners.keydown || listeners.keyup)) {
      suspiciousListeners++;
    }
  });

  if (suspiciousListeners > 3) {
    risks.push('Multiple keyboard event listeners detected');
    contentRiskScore += 15;
  }

  // Check for password field without proper form
  if (hasPasswordField && formCount === 0) {
    risks.push('Password field found without proper form');
    contentRiskScore += 20;
  }

  // Check for too many forms
  if (formCount > 5) {
    risks.push('Unusually high number of forms on page');
    contentRiskScore += 10;
  }

  pageAnalysis = {
    risks,
    contentRiskScore: Math.min(contentRiskScore, 100),
    hasPasswordField,
    formCount,
    hasHiddenInputs: hiddenInputs.length > 0,
    suspiciousKeywords: foundKeywords.length,
    externalForms: externalForms.length > 0,
    mixedContent
  };

  return pageAnalysis;
}

/**
 * Get event listeners for an element (polyfill)
 */
function getEventListeners(element) {
  // This is a simplified version - in real Chrome DevTools, this is available
  // For production, we'd use a different approach
  return null;
}

/**
 * Displays warning overlay on the page
 */
function displayWarning(urlAnalysis, contentAnalysis) {
  if (warningDisplayed) return;

  const totalRiskScore = Math.max(urlAnalysis.riskScore, contentAnalysis.contentRiskScore);
  
  if (totalRiskScore < 60) return; // Only show warning for moderate to high risk

  warningDisplayed = true;

  const overlay = document.createElement('div');
  overlay.id = 'phishguard-warning-overlay';
  overlay.innerHTML = `
    <div class="phishguard-warning-content">
      <div class="phishguard-warning-header">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
        <h1>⚠️ Phishing Warning</h1>
      </div>
      
      <div class="phishguard-risk-meter">
        <div class="risk-score ${totalRiskScore >= 80 ? 'high' : totalRiskScore >= 50 ? 'medium' : 'low'}">
          Risk Score: ${totalRiskScore}/100
        </div>
      </div>

      <div class="phishguard-warning-details">
        <h3>This site has been flagged as potentially dangerous:</h3>
        <ul>
          ${urlAnalysis.risks.map(risk => `<li>${risk}</li>`).join('')}
          ${contentAnalysis.risks.map(risk => `<li>${risk}</li>`).join('')}
        </ul>
      </div>

      <div class="phishguard-warning-actions">
        <button id="phishguard-go-back" class="btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7"></path>
          </svg>
          Go Back Safely
        </button>
        <button id="phishguard-report" class="btn-secondary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 3v18h18"></path>
            <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3"></path>
          </svg>
          Report This Site
        </button>
        <button id="phishguard-proceed" class="btn-tertiary">
          Proceed Anyway (Not Recommended)
        </button>
      </div>

      <div class="phishguard-footer">
        <small>Protected by PhishGuard Defender</small>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  // Add event listeners
  document.getElementById('phishguard-go-back').addEventListener('click', () => {
    window.history.back();
  });

  document.getElementById('phishguard-proceed').addEventListener('click', () => {
    overlay.remove();
    warningDisplayed = false;
  });

  document.getElementById('phishguard-report').addEventListener('click', () => {
    chrome.runtime.sendMessage({
      action: 'reportSite',
      url: window.location.href,
      analysis: { urlAnalysis, contentAnalysis }
    }, (response) => {
      if (response.success) {
        alert('Thank you for reporting this site. It has been added to your report history.');
      }
    });
  });
}

/**
 * Initialize page scanning
 */
async function initialize() {
  // Wait for page to be fully loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
    return;
  }

  // Scan page content
  const contentAnalysis = scanPage();

  // Get URL analysis from background script
  
  // Check Demo Mode locally (quick UI override) before using backend analysis
  chrome.storage.local.get(['demoMode'], (res) => {
    const demo = res && res.demoMode === true;
    if (demo) {
      const forced = {
        url: window.location.href,
        riskScore: 95,
        risks: ['Demo Mode: Forced high risk (presentation)'],
        timestamp: Date.now(),
        isSafe: false
      };
      // Send to background to store and update badge
      chrome.runtime.sendMessage({ action: 'reportSite', url: window.location.href, analysis: forced });
      // Also display immediately using the same flow below by faking urlAnalysis
      const urlAnalysis = forced;
      // Proceed with content analysis using forced URL analysis
      const combined = {
        url: urlAnalysis.url,
        riskScore: Math.min(100, (urlAnalysis.riskScore || 0) + (contentAnalysis.contentRiskScore || 0) / 2),
        risks: Array.from(new Set([...(urlAnalysis.risks || []), ...(contentAnalysis.risks || [])])),
        timestamp: Date.now(),
        isSafe: (Math.min(100, (urlAnalysis.riskScore || 0) + (contentAnalysis.contentRiskScore || 0) / 2) < 30)
      };
      // Store combined analysis
      chrome.runtime.sendMessage({ action: 'reportSite', url: window.location.href, analysis: combined });
      // Update badge and UI via background by requesting updated analysis
      // (Let background handle badge via stored analysis)
      return;
    }
  });
chrome.runtime.sendMessage({
    action: 'analyzeURL',
    url: window.location.href
  }, (urlAnalysis) => {
    if (urlAnalysis) {
      // Display warning if risk is high
      displayWarning(urlAnalysis, contentAnalysis);

      // Send content analysis back to background
      chrome.runtime.sendMessage({
        action: 'analyzeContent',
        data: {
          hasPasswordField: contentAnalysis.hasPasswordField,
          formCount: contentAnalysis.formCount,
          hasHiddenInputs: contentAnalysis.hasHiddenInputs,
          suspiciousKeywords: contentAnalysis.suspiciousKeywords,
          externalForms: contentAnalysis.externalForms,
          mixedContent: contentAnalysis.mixedContent
        }
      });
    }
  });
}

// Start scanning
initialize();
