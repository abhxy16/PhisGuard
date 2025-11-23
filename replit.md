# PhishGuard Defender - Chrome Extension

## Project Overview

PhishGuard Defender is a production-ready Chrome Extension built with Manifest V3 that provides comprehensive phishing protection through AI-enhanced URL scanning and real-time threat detection.

**Status**: Complete and ready for installation  
**Version**: 1.0.0  
**Created**: November 23, 2025

## Purpose

This Chrome Extension protects users from phishing attacks using:
- Advanced URL pattern analysis and risk scoring (0-100)
- Page content scanning for suspicious forms and scripts
- Real-time warning overlays for high-risk sites
- Local report history with export capabilities
- Privacy-first design (all analysis happens locally)

## Project Structure

### Core Extension Files
- `manifest.json` - Manifest V3 configuration with all required permissions
- `background.js` - Service worker with URL analysis and risk scoring algorithms
- `content.js` - Content script for page scanning and warning overlays
- `popup.html/js/css` - Extension popup dashboard interface
- `history.html/js/css` - Report history viewer page
- `styles/warning.css` - Warning overlay styles

### Assets & Documentation
- `icons/` - Extension icons (16x16, 32x32, 128x128)
- `README.md` - Comprehensive technical documentation
- `index.html` - Installation guide (served by documentation server)
- `generate_icons.py` - Icon generation script

## Key Features

### 1. URL-Based Detection
- Homograph attack detection (Unicode spoofing)
- Suspicious pattern recognition (IP URLs, extra subdomains)
- Lookalike domain identification
- Phishing keyword analysis
- Risk scoring algorithm (0-100)

### 2. Page Content Scanning
- Fake login form detection
- Hidden input field analysis
- SSL/HTTPS validation
- Mixed content detection
- JavaScript event listener monitoring

### 3. Real-Time Protection
- Automatic page analysis on every navigation
- Warning overlay for high-risk pages (≥60 score)
- Badge indicators (✓ green, ? yellow, ! red)
- Browser notifications for critical threats

### 4. User Interface
- Beautiful popup dashboard with risk visualization
- Detailed issue explanations
- Context-aware safety recommendations
- Report history with analytics
- Export functionality

## How to Install

1. Open `chrome://extensions/` in Chrome
2. Enable "Developer mode" toggle
3. Click "Load unpacked"
4. Select this project folder
5. Extension icon will appear in toolbar

## Technical Details

### Risk Scoring Algorithm

URL risk factors:
- IP-based URLs: +30 points
- Non-HTTPS: +20 points
- Excessive subdomains (>4): +25 points
- Suspicious TLDs: +15 points
- Unicode characters: +40 points
- Lookalike domains: +45 points
- Phishing keywords: +5 per keyword
- Long URLs (>200 chars): +15 points
- Brand mimicry: +35 points

Content risk factors:
- Password fields + many forms: +25 points
- Suspicious hidden inputs: +20 points
- Phishing keywords: +15 points
- External form submissions: +30 points
- Mixed content: +20 points

### Permissions Used

- `activeTab` - Access current tab for analysis
- `scripting` - Inject content scripts
- `tabs` - Monitor tab changes
- `storage` - Save reports locally
- `notifications` - Show security alerts
- `host_permissions` - Analyze all URLs

## Development Notes

### Documentation Server

A Python HTTP server is configured to serve the installation guide:
- Command: `python -m http.server 5000`
- Port: 5000 (webview)
- Purpose: Display installation instructions to users

This is NOT part of the extension itself - it's just for viewing the installation guide. The actual Chrome Extension runs independently in the browser.

### Testing

To test the extension:
1. Visit safe sites (google.com, github.com) - should show low risk
2. Test suspicious patterns (IP URLs, long subdomains)
3. Check warning overlay on high-risk pages
4. Verify popup dashboard displays correctly
5. Report a site and check history page

### Privacy & Security

- All analysis happens locally on device
- No external API calls or data transmission
- Reports stored in Chrome's secure local storage
- No user tracking or telemetry
- Open source and auditable code

## Architecture

### Background Service Worker (background.js)
- Monitors tab navigation events
- Performs URL analysis and risk scoring
- Manages local storage for reports
- Sends notifications for high-risk sites
- Updates extension badge based on risk level

### Content Script (content.js)
- Injected into all web pages
- Scans DOM for suspicious elements
- Detects forms, hidden inputs, and scripts
- Displays warning overlay when needed
- Communicates with background worker

### Popup Interface (popup.html/js)
- Displays current page analysis
- Shows risk score and detected issues
- Provides safety recommendations
- Links to report history
- Report site functionality

### History Viewer (history.html/js)
- Displays all reported sites
- Shows analytics (total reports, high-risk count)
- Export reports as JSON
- Clear history functionality

## Future Enhancements

Potential additions for future versions:
1. TensorFlow.js ML model integration
2. Community-sourced phishing database
3. SSL certificate deep inspection
4. Detailed analytics dashboard
5. Whitelist/blacklist management
6. Cloud sync (privacy-preserving)

## Recent Changes

**November 23, 2025** - Initial release
- Complete Manifest V3 Chrome Extension
- URL analysis with 11+ detection rules
- Content scanning with 5+ risk factors
- Beautiful UI with popup and history viewer
- Comprehensive documentation
- Icon generation system
- Documentation server setup

## User Preferences

No specific user preferences recorded yet. This is the initial implementation.

## Notes

- Extension requires Chrome with Manifest V3 support
- Cannot analyze chrome:// internal pages (Chrome security restriction)
- Some advanced obfuscation may bypass heuristic detection
- Recommended for Chrome 88+ (Manifest V3 stable support)
