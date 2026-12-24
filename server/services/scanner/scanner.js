
const {
  launchBrowser,
  openPage,
  closeBrowser,
} = require("./browser");

const { runAccessibilityScan } = require("./axe");
const { normalizeResults } = require("./normalizer");
const { validateUrl } = require("./urlValidator");

async function scanWebsite(url) {
  let browser;
  let context;
  let openedPage;

  try {
    // 1. Validate the initial URL.
    const safeUrl = await validateUrl(url, {
      resolveDns: false,
    });

    // 2. Launch the browser through the configured proxy.
    browser = await launchBrowser();

    // 3. Navigate to the website.
    openedPage = await openPage(browser, safeUrl);
    context = openedPage.context;

    // 4. Validate the final URL after navigation.
    // The proxy remains responsible for blocking unsafe
    // destinations during redirects and network requests.
    const finalSafeUrl = await validateUrl(
      openedPage.finalUrl,
      { resolveDns: false }
    );

    // 5. Run accessibility analysis.
    const axeResults = await runAccessibilityScan(
      openedPage.page
    );

    // 6. Normalize results using the final URL.
    return normalizeResults(
      finalSafeUrl,
      openedPage.pageTitle,
      axeResults
    );

  } catch (error) {
    console.error(
      "Accessibility scan failed:",
      error.message
    );

    return {
      url,
      status: "failed",
      pageTitle: null,
      scannedAt: new Date().toISOString(),
      summary: {
        totalViolations: 0,
        affectedNodes: 0,
        critical: 0,
        serious: 0,
        moderate: 0,
        minor: 0,
        unknown: 0,
        incompleteCount: 0,
      },
      violations: [],
      incomplete: [],
      passes: [],
      inapplicable: [],
      error: error.message,
    };

  } finally {
    if (browser) {
      try {
        await closeBrowser(browser, context);
      } catch (cleanupError) {
        console.error(
          "Browser cleanup failed:",
          cleanupError.message
        );
      }
    }
  }
}

module.exports = {
  scanWebsite,
};
