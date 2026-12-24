# Accessibility Scanner Module

**Project:** Accessibility Audit Platform\
**Module:** Accessibility Scanner\
**Development Status:** Core implementation completed; backend integration tested; further production security validation pending.

---

## 1. Module Overview

The Accessibility Scanner is a backend scanning component developed for the Accessibility Audit Platform.

Its main responsibility is to automatically examine public websites, identify accessibility issues, and return structured scan results that the main backend can store and provide to users.

The scanner uses:

- **Playwright** to automate browser navigation.
- **Chromium** as the browser engine.
- **axe-core** to detect accessibility violations.
- **Node.js** to execute the scanning workflow.
- **Squid Proxy** to control outbound browser traffic.
- **Docker** to provide an isolated scanning environment.

The scanner is integrated into the existing Express.js application. It does not require a separate production Express server.

### 1.1 My Development Responsibilities

My assigned responsibility is the **Accessibility Scanner component**, including its implementation, testing, browser automation, and network security controls.

The main areas I developed and tested are:

1. Playwright and Chromium browser automation.
2. Automated accessibility analysis using axe-core.
3. URL validation and restricted-address detection.
4. Accessibility violation collection and severity classification.
5. Scan result normalization and summary generation.
6. Browser and context resource management.
7. Docker-based scanner execution.
8. Squid proxy configuration and outbound traffic restrictions.
9. Redirect and network security testing.
10. Integration of the scanner service with the existing Express backend.

### 1.2 Responsibility Boundaries

The scanner is one component of the larger platform. Other team members are responsible for the main application features.

| Component | Main responsibility |
|---|---|
| Accessibility Scanner (my part) | Browser automation, accessibility analysis, URL validation, result normalization, scanner security |
| Main Express Backend | API routes, authentication, scan controllers, authorization |
| MongoDB | User, scan, and finding data persistence |
| Frontend | Login, registration, dashboard, scan forms, history, and report display |
| Docker Infrastructure | Container execution and communication between services |

**Important:** I do not own the frontend, authentication system, or database implementation. My scanner receives a website URL through the backend workflow and returns scan results for the main application to process.

---

## 2. Scanner Workflow

The scanner follows this general process:

1. Receives a website URL from the backend.
2. Validates the URL before navigation.
3. Checks for restricted addresses and hostname conditions.
4. Launches Chromium through Playwright.
5. Configures the required Squid proxy.
6. Navigates to the target website.
7. Executes axe-core accessibility analysis.
8. Collects violations, passed checks, incomplete checks, and inapplicable checks.
9. Normalizes the collected information.
10. Returns a structured result to the backend.
11. Closes browser and page resources.

### Scanner Architecture

```text
             Main Express Backend
                      |
                      v
                Scanner Service
                      |
             URL Validation
                      |
                      v
             Browser Configuration
                      |
                      v
              Playwright + Chromium
                      |
                      v
                Squid Egress Proxy
                      |
                      v
                Target Website
                      |
                      v
                 axe-core
                      |
                      v
             Accessibility Results
                      |
                      v
               Result Normalizer
                      |
                      v
             Structured Scan Result
                      |
                      v
              Main Express Backend
```

---

## 3. Project Structure

```text
server/
├── services/
│   └── scanner/
│       ├── axe.js
│       ├── browser.js
│       ├── normalizer.js
│       ├── scanner.js
│       └── urlValidator.js
│
├── testScanner.js
├── testUrlValidator.js
├── testRedirectValidation.js
└── testRuntimeRedirect.js

docker/
└── proxy/
    └── squid.conf
```

### File Responsibilities

| File | Responsibility |
|---|---|
| `scanner.js` | Main scanning workflow, orchestration, and error handling |
| `browser.js` | Playwright browser launch, proxy configuration, and page navigation |
| `axe.js` | Executes axe-core accessibility analysis |
| `normalizer.js` | Structures results and calculates violation summaries |
| `urlValidator.js` | Validates URLs and checks restricted addresses |
| `testScanner.js` | Tests successful scans and invalid URL handling |
| `testUrlValidator.js` | Tests URL validation and restricted IP handling |
| `testRedirectValidation.js` | Tests redirect URL validation independently |
| `testRuntimeRedirect.js` | Tests browser redirect behavior through the Squid proxy |
| `squid.conf` | Defines proxy access rules and restricted destination networks |

---

## 4. Technologies and Dependencies

### Technologies

- Node.js
- JavaScript (CommonJS)
- Express.js integration
- Playwright
- Chromium
- axe-core
- `@axe-core/playwright`
- `ipaddr.js`
- Docker and Docker Compose
- Squid Proxy
- MongoDB integration through the main backend

### Dependencies

```bash
npm install playwright @axe-core/playwright ipaddr.js
```

Install Chromium if it is not already included in the Docker image:

```bash
npx playwright install chromium
```

The scanner Docker image must contain the required Chromium browser binaries and system dependencies.

---

## 5. Proxy Configuration

The scanner uses a Squid egress proxy to control outbound browser traffic.

Required environment variables:

```env
SCANNER_REQUIRE_PROXY=true
SCANNER_PROXY_SERVER=http://egress-proxy:3128
```

When `SCANNER_REQUIRE_PROXY=true`, browser launch is refused if the required proxy configuration is missing.

The scanner uses the proxy for browser navigation and outbound requests.

**Important:** The required proxy must remain enabled in the production scanning configuration. Direct browser access must not be treated as an acceptable fallback.

---

## 6. How the Backend Uses the Scanner

The scanner is designed as a reusable service that the existing Express backend can import.

### Import

```js
const { scanWebsite } = require("./services/scanner/scanner");
```

### Execute a Scan

```js
const result = await scanWebsite("https://example.com");

console.log(result);
```

The function is asynchronous and returns a Promise containing the scan result.

### Scanner Input

| Input | Description |
|---|---|
| `url` | Website URL to examine |

The scanner handles browser navigation, accessibility analysis, result normalization, and scanner-level errors.

The main backend handles authentication, authorization, API responses, and database persistence.

---

## 7. Successful Scan Response

Example based on the completed Example Domain regression test:

```json
{
  "url": "https://example.com/",
  "status": "completed",
  "pageTitle": "Example Domain",
  "summary": {
    "totalViolations": 3,
    "affectedNodes": 9,
    "critical": 0,
    "serious": 0,
    "moderate": 3,
    "minor": 0,
    "unknown": 0,
    "incompleteCount": 1
  },
  "violations": [],
  "incomplete": [],
  "passes": [],
  "inapplicable": []
}
```

The arrays above are abbreviated for documentation. Actual scanner responses contain the corresponding axe-core result objects.

The `scannedAt` field is included where generated by the scanner implementation.

### Summary Fields

| Field | Description |
|---|---|
| `totalViolations` | Number of accessibility violation rules |
| `affectedNodes` | Total number of affected HTML nodes |
| `critical` | Critical-impact violation rules |
| `serious` | Serious-impact violation rules |
| `moderate` | Moderate-impact violation rules |
| `minor` | Minor-impact violation rules |
| `unknown` | Violations with unknown or unrecognized impact |
| `incompleteCount` | Checks that require additional manual review |

---

## 8. Accessibility Violation Information

Each violation returned by axe-core can contain:

- `id`: Accessibility rule identifier.
- `impact`: Severity level.
- `description`: Explanation of the accessibility issue.
- `help`: Suggested improvement.
- `helpUrl`: Reference documentation.
- `nodes`: Affected HTML elements and related information.

Each affected node can include:

- `target`: Selector identifying the affected element.
- `html`: Relevant HTML markup.
- `failureSummary`: Explanation of the detected problem.

The scanner normalizes these results so the backend can store them using the platform's Findings data model.

### Types of axe-core Results

| Result type | Meaning |
|---|---|
| Violations | Accessibility rules that failed |
| Passes | Accessibility rules that passed |
| Incomplete | Rules requiring additional manual review |
| Inapplicable | Rules that did not apply to the page |

**Important:** Automated accessibility results do not represent a complete accessibility audit. Some issues require manual testing and human evaluation.

---

## 9. Failed Scan Response

When URL validation or scanning fails, the scanner returns a structured failure result.

Example:

```json
{
  "url": "not-a-valid-url",
  "status": "failed",
  "pageTitle": null,
  "summary": {
    "totalViolations": 0,
    "affectedNodes": 0,
    "critical": 0,
    "serious": 0,
    "moderate": 0,
    "minor": 0,
    "unknown": 0,
    "incompleteCount": 0
  },
  "violations": [],
  "incomplete": [],
  "passes": [],
  "inapplicable": [],
  "error": "Invalid URL format."
}
```

The `error` field provides the failure message.

The invalid URL regression test confirmed that malformed input is rejected rather than proceeding with a successful browser scan.

---

## 10. Testing and Verification

The scanner has separate tests for accessibility scanning, URL validation, and runtime network security.

### 10.1 Run Tests Locally

Run commands from the `server` directory.

**Full scanner test:**

```bash
node testScanner.js
```

**URL validation test:**

```bash
node testUrlValidator.js
```

**Redirect validation test:**

```bash
node testRedirectValidation.js
```

### 10.2 Runtime Redirect Security Test

This test runs inside the scanner's Docker network namespace and uses the configured Squid proxy.

Run from the project root in PowerShell:

```powershell
docker run --rm `
  --network container:accessibility-scanner `
  --entrypoint node `
  -v "${PWD}\server\testRuntimeRedirect.js:/app/testRuntimeRedirect.js:ro" `
  -w /app `
  -e SCANNER_PROXY_SERVER=http://egress-proxy:3128 `
  accessibility-audit-platform-scanner:latest `
  /app/testRuntimeRedirect.js
```

### 10.3 Full Scanner Regression Test Through Docker

```powershell
docker run --rm `
  --network container:accessibility-scanner `
  --entrypoint node `
  -v "${PWD}\server\testScanner.js:/app/testScanner.js:ro" `
  -w /app `
  -e SCANNER_REQUIRE_PROXY=true `
  -e SCANNER_PROXY_SERVER=http://egress-proxy:3128 `
  accessibility-audit-platform-scanner:latest `
  /app/testScanner.js
```

### 10.4 Verified Test Results

| Test | Verified result |
|---|---|
| URL validation | 26/26 tests passed |
| Example Domain accessibility scan | Completed successfully |
| W3C accessibility scan | Completed successfully |
| Invalid URL handling | Correctly rejected |
| Public website through Squid | HTTP 200 |
| Controlled localhost redirect | HTTP 403 |
| Missing required proxy configuration | Browser launch refused |
| Squid configuration parsing | Successful |
| DNS rebinding isolated test | Second restricted destination denied with HTTP 403 |

### 10.5 Accessibility Regression Results

**Example Domain**

| Metric | Result |
|---|---:|
| Status | Completed |
| Violations | 3 |
| Affected nodes | 9 |
| Moderate violations | 3 |
| Passed checks | 10 |
| Incomplete checks | 1 |

**W3C Website**

| Metric | Result |
|---|---:|
| Status | Completed |
| Violations | 0 |
| Affected nodes | 0 |
| Passed checks | 39 |
| Incomplete checks | 0 |

**Invalid URL**

| Metric | Result |
|---|---|
| Status | Failed |
| Error | Invalid URL format |
| Successful browser scan | Not performed |

These are regression test observations, not a guarantee that all websites will produce the same results.

---

## 11. Security Implementation

Security is an important part of the scanner because it accepts URLs and automatically navigates to external websites.

### 11.1 URL Validation

The URL validation layer:

- Allows HTTP and HTTPS URLs.
- Rejects URLs containing embedded credentials.
- Rejects localhost and selected internal hostnames.
- Rejects selected private and restricted IP addresses.
- Checks DNS resolution before browser navigation in the normal validation mode.
- Uses a controlled DNS-resolution mode when browser requests are enforced through the proxy.

### 11.2 Docker Network and Squid Proxy

The scanner uses a Docker-based network architecture with a Squid egress proxy.

The configured controls include:

- A dedicated internal scanner network.
- Restricted scanner-to-proxy connectivity.
- Proxy access rules for the designated scanner container.
- Restrictions on private and selected reserved destination networks.
- Blocking of the tested localhost redirect destination.
- Fail-closed browser startup when the required proxy configuration is missing.

### 11.3 Redirect Protection Test

A controlled redirect test was performed to verify that a public website redirecting the browser to a localhost destination would not bypass the proxy restrictions.

Observed results:

| Scenario | Result |
|---|---|
| Public website access | HTTP 200 |
| Redirect destination | HTTP 403 |
| Squid access log | TCP_DENIED/403 |

This demonstrates that the configured proxy blocked the tested restricted redirect destination.

### 11.4 DNS Rebinding Test

**Status: Passed in an isolated test environment.**

Objective: Verify that the Squid proxy denies a hostname when its DNS response changes from an allowed destination to a restricted internal destination.

Test procedure:

1. Used a controlled DNS server.
2. Configured the first A-record response as `10.20.0.11`.
3. Configured the subsequent A-record response as `10.20.0.10`.
4. Sent requests through the isolated Squid proxy.
5. Inspected DNS responses and Squid access logs.

Observed results:

| Request | Result |
|---|---|
| First destination | HTTP 200 |
| Second restricted destination | HTTP 403 |
| Squid log for second request | TCP_DENIED/403 |

**Conclusion:** The isolated test successfully demonstrated denial of the second destination under the tested DNS and proxy configuration.

This is evidence for the specific test configuration, not proof of complete DNS rebinding protection in production.

### 11.5 Security Limitations and Remaining Work

The current tests do not establish complete SSRF protection.

Further review is required for:

- Comprehensive IPv4 and IPv6 reserved-address coverage.
- DNS rebinding across additional DNS and browser conditions.
- Alternative redirect destinations.
- Browser subresource requests and other outbound traffic.
- Proxy failure and bypass scenarios.
- Production Docker network isolation.
- Production network-level security review.

Network-level controls must remain the primary security boundary. URL validation and Playwright request interception provide additional protection but should not be treated as the only security mechanisms.

Only scan websites that the platform is authorized to access.

---

## 12. Integration With the Main Backend

The scanner has been integrated into the existing Express.js backend workflow.

### Integration Flow

```text
Frontend
   |
   v
Express API
   |
   v
Authentication Middleware
   |
   v
Scan Controller
   |
   v
Scanner Service
   |
   v
Playwright + Chromium
   |
   v
axe-core Accessibility Analysis
   |
   v
Normalized Scan Results
   |
   v
Backend Persistence
   |
   v
MongoDB
   |
   v
Scan Findings and Frontend Report
```

### Scanner Responsibilities

The scanner handles:

- Website navigation.
- Accessibility analysis.
- URL validation.
- Result collection and normalization.
- Scanner-level error handling.
- Browser and context cleanup.

### Main Backend Responsibilities

The main backend handles:

- User authentication.
- Scan ownership and authorization.
- API endpoints.
- Database persistence.
- Scan history.
- Findings retrieval.

### Integration Verification

The following integration scenarios were tested successfully:

- Authenticated scan requests.
- Scanner execution through the Express backend.
- Accessibility results returned through the backend.
- Scan results saved in MongoDB.
- Retrieval of saved scan details.
- Retrieval of associated accessibility findings.
- Empty findings returned for a scan with zero violations.

The backend's scan-history and authentication endpoints were also tested separately as part of integration verification. Their implementation remains the responsibility of the main backend team.

---

## 13. Development Status

### Core Scanner

- [x] Playwright browser setup.
- [x] Chromium integration.
- [x] axe-core integration.
- [x] URL validation.
- [x] Accessibility violation detection.
- [x] Severity classification.
- [x] Result normalization.
- [x] Passed, incomplete, and inapplicable checks.
- [x] Structured error handling.
- [x] Browser and context cleanup.
- [x] Basic scanner regression tests.

### Security and Network Integration

- [x] Squid proxy configuration.
- [x] Required proxy environment configuration.
- [x] Missing-proxy fail-closed test.
- [x] Public website access through proxy.
- [x] Controlled localhost redirect-blocking test.
- [x] Squid configuration parsing.
- [x] Isolated DNS rebinding verification.
- [ ] Comprehensive SSRF security testing.
- [ ] Complete production network security review.

### Backend Integration

- [x] Scanner service integrated into Express backend.
- [x] Authenticated scan workflow tested.
- [x] Scan results returned through the backend.
- [x] MongoDB scan persistence tested.
- [x] Findings retrieval tested.
- [ ] Full production deployment validation.

---

## 14. Conclusion

The Accessibility Scanner is the backend component responsible for automatically examining websites and identifying accessibility issues.

The implementation uses Playwright, Chromium, and axe-core to perform browser-based accessibility analysis. It validates website URLs, collects accessibility findings, classifies violation severity, normalizes results, and returns structured responses to the main Express backend.

The scanner has also been integrated with the platform's Docker environment and Squid egress proxy. Regression tests verified successful public website scans, invalid URL rejection, controlled redirect blocking, and an isolated DNS rebinding scenario.

The scanner-to-backend workflow has been tested, including scan execution, result persistence, and findings retrieval.

Further security testing and production deployment validation remain necessary before claiming complete production SSRF protection.

**Final responsibility summary:** My contribution focuses on the Accessibility Scanner service, browser automation, accessibility analysis, URL validation, result processing, Docker-based scanner execution, proxy configuration, and scanner security testing. The frontend, authentication implementation, and database/API management belong to the respective team members.

---

**Module:** Accessibility Scanner\
**Project:** Accessibility Audit Platform\
**Primary Purpose:** Automated website accessibility analysis\
**Technologies:** Node.js, Playwright, Chromium, axe-core, Docker, Squid Proxy\
**Integration:** Existing Express.js backend\
**Status:** Core implementation and integration tested; further production security validation pending.
