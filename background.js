/**
 * PhishGuard Defender - Background Service Worker
 * Handles URL analysis, risk scoring, and tab monitoring
 */

// Suspicious TLDs and patterns
const SUSPICIOUS_TLDS = ['tk', 'ml', 'ga', 'cf', 'gq', 'xyz', 'top', 'club', 'online', 'site'];
const PHISHING_KEYWORDS = [
  'verify', 'account', 'suspended', 'security', 'alert', 'urgent', 'confirm',
  'update', 'login', 'password', 'banking', 'paypal', 'amazon', 'apple',
  'microsoft', 'secure', 'unlock', 'expire', 'limited', 'restore'
];

const TRUSTED_DOMAINS = [
  'google.com', 'youtube.com', 'facebook.com', 'twitter.com', 'instagram.com',
  'linkedin.com', 'github.com', 'microsoft.com', 'apple.com', 'amazon.com',
  'paypal.com', 'ebay.com', 'netflix.com', 'wikipedia.org'
];

/**
 * Analyzes a URL for phishing indicators
 * @param {string} url - The URL to analyze
 * @returns {Object} Analysis result with risk score and reasons
 */
function analyzeURL(url) {
  const risks = [];
  let riskScore = 0;

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    const pathname = urlObj.pathname;
    const protocol = urlObj.protocol;

    // Check for IP-based URLs
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
      risks.push('Using IP address instead of domain name');
      riskScore += 30;
    }

    // Check for non-HTTPS
    if (protocol !== 'https:') {
      risks.push('Not using secure HTTPS connection');
      riskScore += 20;
    }

    // Check for excessive subdomains
    const parts = hostname.split('.');
    if (parts.length > 4) {
      risks.push('Suspicious number of subdomains');
      riskScore += 25;
    }

    // Check for suspicious TLDs
    const tld = parts[parts.length - 1];
    if (SUSPICIOUS_TLDS.includes(tld)) {
      risks.push(`Suspicious top-level domain: .${tld}`);
      riskScore += 15;
    }

    // Check for homograph attacks (Unicode characters)
    if (/[^\x00-\x7F]/.test(hostname)) {
      risks.push('Contains non-ASCII characters (possible spoofing)');
      riskScore += 40;
    }

    // Check for lookalike domains
    const lookalikePairs = [
      ['0', 'o'], ['1', 'l'], ['1', 'i'], ['5', 's'], 
      ['rn', 'm'], ['vv', 'w'], ['cl', 'd']
    ];
    
    for (const [char1, char2] of lookalikePairs) {
      if (hostname.includes(char1)) {
        for (const trusted of TRUSTED_DOMAINS) {
          if (trusted.replace(new RegExp(char2, 'g'), char1) === hostname) {
            risks.push(`Possible lookalike domain mimicking ${trusted}`);
            riskScore += 45;
            break;
          }
        }
      }
    }

    // Check for phishing keywords in URL
    const fullUrl = url.toLowerCase();
    const keywordsFound = PHISHING_KEYWORDS.filter(kw => fullUrl.includes(kw));
    if (keywordsFound.length >= 2) {
      risks.push(`Multiple phishing keywords: ${keywordsFound.slice(0, 3).join(', ')}`);
      riskScore += keywordsFound.length * 5;
    }

    // Check for long URLs (often used for obfuscation)
    if (url.length > 200) {
      risks.push('Unusually long URL (possible obfuscation)');
      riskScore += 15;
    }

    // Check for excessive query parameters
    const searchParams = Array.from(urlObj.searchParams.keys());
    if (searchParams.length > 10) {
      risks.push('Excessive query parameters');
      riskScore += 10;
    }

    // Check for suspicious patterns in path
    if (pathname.includes('..') || pathname.includes('//')) {
      risks.push('Suspicious path traversal patterns');
      riskScore += 20;
    }

    // Check if domain mimics trusted brand
    for (const trusted of TRUSTED_DOMAINS) {
      const baseDomain = trusted.split('.')[0];
      if (hostname.includes(baseDomain) && !hostname.endsWith(trusted)) {
        risks.push(`Domain contains "${baseDomain}" but is not official ${trusted}`);
        riskScore += 35;
        break;
      }
    }

    // Cap risk score at 100
    riskScore = Math.min(riskScore, 100);

    return {
      url,
      riskScore,
      risks,
      timestamp: Date.now(),
      isSafe: riskScore < 30
    };

  } catch (error) {
    return {
      url,
      riskScore: 0,
      risks: ['Invalid URL format'],
      timestamp: Date.now(),
      isSafe: true
    };
  }
}

/**
 * Stores analysis result in local storage
 */
async function storeAnalysis(tabId, analysis) {
  const key = `analysis_${tabId}`;
  await chrome.storage.local.set({ [key]: analysis });
}

/**
 * Handles tab updates to analyze URLs
 */
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' && tab.url) {
    // Skip chrome:// and extension URLs
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      return;
    }

    const analysis = analyzeURL(tab.url);
    await storeAnalysis(tabId, analysis);

    // If high risk, show notification
    if (analysis.riskScore >= 70) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: 'PhishGuard Alert',
        message: `High phishing risk detected (${analysis.riskScore}/100)`,
        priority: 2
      });
    }

    // Update badge
    updateBadge(tabId, analysis.riskScore);
  }
});

/**
 * Updates extension badge based on risk score
 */
function updateBadge(tabId, riskScore) {
  let color, text;
  
  if (riskScore >= 70) {
    color = '#dc3545';
    text = '!';
  } else if (riskScore >= 40) {
    color = '#ffc107';
    text = '?';
  } else {
    color = '#28a745';
    text = '✓';
  }

  chrome.action.setBadgeText({ tabId, text });
  chrome.action.setBadgeBackgroundColor({ tabId, color });
}

/**
 * Handles messages from content script and popup
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'analyzeURL') {
    // Check Demo Mode before analyzing real URL
    chrome.storage.local.get(['demoMode'], (res) => {
      if (res && res.demoMode) {
        const analysis = {
          url: request.url,
          riskScore: 95,
          risks: ['Demo Mode: Forced high risk (presentation)'],
          timestamp: Date.now(),
          isSafe: false
        };
        sendResponse(analysis);
      } else {
        const analysis = analyzeURL(request.url);
        sendResponse(analysis);
      }
    });
    return true; // async response
  } else if (request.action === 'getAnalysis') {
    chrome.storage.local.get(`analysis_${request.tabId}`, (result) => {
      sendResponse(result[`analysis_${request.tabId}`] || null);
    });
    return true; // Keep channel open for async response
  } else if (request.action === 'reportSite') {
    saveReport(request.url, request.analysis);
    sendResponse({ success: true });
  } else if (request.action === 'analyzeContent') {
    // Content analysis from content script
    const contentScore = analyzeContentRisks(request.data);
    sendResponse({ contentScore });
  }
  return true;
});

/**
 * Analyzes content risks from page scanning
 */
function analyzeContentRisks(data) {
  let score = 0;
  
  if (data.hasPasswordField && data.formCount > 3) {
    score += 25;
  }
  if (data.hasHiddenInputs) {
    score += 20;
  }
  if (data.suspiciousKeywords > 2) {
    score += 15;
  }
  if (data.externalForms) {
    score += 30;
  }
  if (data.mixedContent) {
    score += 20;
  }
  
  return Math.min(score, 100);
}

/**
 * Saves reported site to storage
 */
async function saveReport(url, analysis) {
  const reports = await chrome.storage.local.get('reports');
  const reportList = reports.reports || [];
  
  reportList.unshift({
    url,
    analysis,
    reportedAt: Date.now()
  });
  
  // Keep only last 100 reports
  if (reportList.length > 100) {
    reportList.pop();
  }
  
  await chrome.storage.local.set({ reports: reportList });
}

// Initialize
chrome.runtime.onInstalled.addListener(() => {
  console.log('PhishGuard Defender installed successfully');
});
