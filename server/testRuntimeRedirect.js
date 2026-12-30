
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function testRuntimeRedirect() {
  let browser;

  const initialUrl = "http://redirect-test.invalid/redirect";
  const restrictedUrl = "http://127.0.0.1/blocked";

  try {
    console.log("==================================");
    console.log(" SQUID REDIRECT SECURITY TEST");
    console.log("==================================");

    const proxyServer =
      process.env.SCANNER_PROXY_SERVER || "http://egress-proxy:3128";

    browser = await chromium.launch({
      headless: true,
      proxy: {
        server: proxyServer,
        bypass: "",
      },
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    // Simulate a harmless initial HTTP redirect.
    // This request is fulfilled locally by Playwright.
    await page.route(initialUrl, async (route) => {
      console.log("Simulating initial redirect.");

      await route.fulfill({
        status: 302,
        headers: {
          location: restrictedUrl,
        },
      });
    });

    console.log("Initial URL:", initialUrl);
    console.log("Restricted destination:", restrictedUrl);

    const response = await page.goto(initialUrl, {
      waitUntil: "domcontentloaded",
      timeout: 15000,
    });

    const result = {
      finalUrl: page.url(),
      httpStatus: response ? response.status() : null,
    };

    console.log("\nResult:");
    console.log(JSON.stringify(result, null, 2));

    assert.equal(
      result.httpStatus,
      403,
      "Expected Squid to deny the redirected localhost request."
    );

    assert.equal(
      result.finalUrl,
      restrictedUrl,
      "Browser did not reach the expected redirect destination."
    );

    console.log("\nPASS: Initial redirect was simulated.");
    console.log("PASS: Redirect destination was reached by the browser.");
    console.log("PASS: Squid denied the restricted destination.");

  } catch (error) {
    console.error("\nTEST FAILED:", error.message);
    process.exitCode = 1;

  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

testRuntimeRedirect();
