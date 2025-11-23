# PhishGuard Defender
### AI-Enhanced Phishing Protection Chrome Extension

![PhishGuard Defender](icons/icon128.png)

## Overview

PhishGuard Defender is a production-ready Chrome Extension that protects users from phishing attacks using advanced URL analysis, page content scanning, and real-time threat detection. Built with Manifest V3, it provides comprehensive security without requiring any external backend services.

## Features

### 🔍 URL-Based Detection
- **Homograph Attack Detection**: Identifies Unicode spoofing (e.g., "paypa1.com")
- **Suspicious Pattern Recognition**: Detects extra subdomains, IP-based URLs, and obfuscated tracking links
- **Lookalike Domain Detection**: Identifies domains mimicking trusted brands
- **Risk Scoring**: Provides 0-100 risk scores for every page

### 🛡️ Page Content Scanning
- **Fake Login Form Detection**: Identifies suspicious login interfaces
- **Hidden Input Analysis**: Detects hidden fields collecting sensitive data
- **SSL/HTTPS Validation**: Checks for secure connections and mixed content
- **Keylogger Pattern Detection**: Identifies suspicious JavaScript event listeners

### 🤖 AI-Based Heuristic Classification
- **Rule-Based Scoring**: Lightweight ML-inspired heuristics (no external backend required)
- **Keyword Analysis**: Detects phishing phrases like "verify your account" and "security alert"
- **DOM Structure Analysis**: Identifies anomalous page structures

### ⚡ Real-Time Warning System
- **Instant Alerts**: Shows overlay warnings for high-risk pages
- **User Actions**:
  - "Go Back Safely" - Navigate away immediately
  - "Proceed Anyway" - Dismiss warning (not recommended)
  - "Report This Site" - Add to report history

### 📊 User Dashboard
- **Risk Visualization**: Color-coded risk meters and badges
- **Detailed Analysis**: View specific security issues detected
- **Safety Recommendations**: Context-aware security tips

### 📝 Report History
- **Local Storage**: Saves all reported sites
- **Analytics**: View total reports and high-risk site counts
- **Export Functionality**: Download reports as JSON

## Installation

### Method 1: Load Unpacked Extension (Development)

1. **Download/Clone** this repository to your local machine

2. **Open Chrome Extensions Page**:
   - Navigate to `chrome://extensions/`
   - Or click Menu (⋮) → More Tools → Extensions

3. **Enable Developer Mode**:
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the Extension**:
   - Click "Load unpacked"
   - Select the folder containing the extension files
   - The extension should now appear in your extensions list

5. **Verify Installation**:
   - Look for the PhishGuard Defender icon in your Chrome toolbar
   - The extension is now active and protecting your browsing

### Method 2: Package as .crx (Production)

1. Navigate to `chrome://extensions/`
2. Enable Developer Mode
3. Click "Pack extension"
4. Select the extension directory
5. Click "Pack Extension" to create a `.crx` file
6. Distribute the `.crx` file to users

## Usage

### Basic Usage

1. **Browse Normally**: PhishGuard works automatically in the background
2. **Check Badge**: Look at the extension icon badge:
   - ✓ (Green) = Safe
   - ? (Yellow) = Moderate risk
   - ! (Red) = High risk

3. **View Details**: Click the extension icon to see detailed analysis
4. **Warning Overlay**: High-risk pages will show a full-page warning

### Popup Dashboard

Click the extension icon to view:
- Current page risk score (0-100)
- Specific security issues detected
- Safety recommendations
- Report and history options

### Report History

1. Click the extension icon
2. Click "View History"
3. View all reported sites with timestamps and risk scores
4. Export reports or clear history

## File Structure

```
phishguard-defender/
├── manifest.json              # Extension configuration (Manifest V3)
├── background.js              # Service worker with detection logic
├── content.js                 # Page scanner and warning overlay
├── popup.html                 # Extension popup interface
├── popup.js                   # Popup functionality
├── popup.css                  # Popup styles
├── history.html               # Report history viewer
├── history.js                 # History functionality
├── history.css                # History styles
├── styles/
│   └── warning.css           # Warning overlay styles
├── icons/
│   ├── icon16.png            # 16x16 extension icon
│   ├── icon32.png            # 32x32 extension icon
│   └── icon128.png           # 128x128 extension icon
└── README.md                  # This file
```

## Technical Details

### Permissions Explained

- **activeTab**: Access current tab to analyze the page
- **scripting**: Inject content scripts for page scanning
- **tabs**: Monitor tab changes and URLs
- **storage**: Save reports and settings locally
- **notifications**: Show security alerts
- **host_permissions**: Analyze URLs across all sites

### Detection Algorithms

#### URL Risk Scoring
- IP-based URLs: +30 points
- Non-HTTPS: +20 points
- Excessive subdomains (>4): +25 points
- Suspicious TLDs (.tk, .ml, etc.): +15 points
- Unicode characters: +40 points
- Lookalike domains: +45 points
- Phishing keywords: +5 per keyword
- Long URLs (>200 chars): +15 points
- Excessive query params: +10 points
- Path traversal patterns: +20 points
- Brand mimicry: +35 points

#### Content Risk Scoring
- Password fields + many forms: +25 points
- Suspicious hidden inputs: +20 points
- Phishing keywords: +15 points
- External form submissions: +30 points
- Mixed content on HTTPS: +20 points

### Performance

- **Lightweight**: No external API calls or network overhead
- **Non-blocking**: Runs asynchronously to avoid page slowdown
- **Efficient**: Uses Chrome's built-in APIs for optimal performance

## Testing the Extension

### Test Cases

1. **Safe Sites**: Visit trusted sites (google.com, github.com)
   - Should show green badge with low risk score

2. **Suspicious URLs**: Test with URLs containing:
   - IP addresses: `http://192.168.1.1`
   - Extra subdomains: `login.verify.paypal.com.fake.net`
   - Non-HTTPS: `http://insecure-site.com`

3. **Page Content**: Test pages with:
   - Multiple password fields
   - Hidden inputs
   - External form submissions
   - Mixed content

4. **Warning System**: High-risk pages (score ≥60) should trigger warning overlay

5. **Report Feature**: Report a site and check history page

## Development

### Prerequisites
- Google Chrome (latest version)
- Basic knowledge of JavaScript, HTML, CSS
- Understanding of Chrome Extension APIs

### Customization

#### Modify Risk Thresholds
Edit `background.js` to adjust risk scoring:
```javascript
// Line ~150: Modify risk score calculations
riskScore += 30; // Adjust these values
```

#### Add New Detection Rules
In `background.js`, add to `analyzeURL()` function:
```javascript
// Add custom detection logic
if (yourCondition) {
  risks.push('Your custom risk message');
  riskScore += yourPoints;
}
```

#### Customize UI
- Edit `popup.css` and `warning.css` for styling
- Modify `popup.html` and `history.html` for structure

### Debugging

1. **View Background Logs**:
   - Go to `chrome://extensions/`
   - Click "Service Worker" under PhishGuard Defender
   - Check console for background script logs

2. **Debug Content Script**:
   - Open DevTools on any page (F12)
   - Check console for content script logs

3. **Inspect Popup**:
   - Right-click extension icon → "Inspect popup"
   - Debug popup.js in DevTools

## Security Considerations

- **Privacy**: All analysis happens locally - no data sent to external servers
- **Storage**: Reports stored locally using Chrome's secure storage API
- **No Tracking**: Extension does not track or collect user data
- **Open Source**: Code is transparent and auditable

## Known Limitations

- Cannot analyze pages before they load (Chrome security restriction)
- Limited to heuristic-based detection (no ML model included)
- Cannot access chrome:// internal pages
- Some advanced obfuscation techniques may bypass detection

## Future Enhancements

1. **ML Model Integration**: Add TensorFlow.js for enhanced AI detection
2. **Community Database**: Implement shared phishing URL database
3. **SSL Certificate Validation**: Deep inspection of SSL certificates
4. **Analytics Dashboard**: Detailed protection statistics
5. **Whitelist/Blacklist**: User-managed site lists
6. **Cloud Sync**: Optional cloud backup of reports (privacy-preserving)

## License

This project is provided as-is for educational and security purposes.

## Support

For issues, questions, or contributions:
- Check the documentation above
- Review code comments for implementation details
- Test thoroughly before reporting bugs

## Credits

**PhishGuard Defender** - Built with modern web technologies and Chrome Extension APIs

---

**Version**: 1.0.0  
**Manifest Version**: 3  
**Last Updated**: November 2025

**Stay safe online! 🛡️**
