
const { chromium } = require("playwright");
const { validateUrl } = require("./urlValidator");

async function launchBrowser() {
  const proxyServer = process.env.SCANNER_PROXY_SERVER;
  const requireProxy =
    process.env.SCANNER_REQUIRE_PROXY === "true" ||
    process.env.NODE_ENV === "production";

  if (requireProxy && !proxyServer) {
    throw new Error("Required scanner proxy is not configured.");
  }

  const options = {
    headless: true,
  };

  if (proxyServer) {
    options.proxy = {
      server: proxyServer,
      bypass: "",
    };
  }

  return chromium.launch(options);
}

async function openPage(browser, url, options = {}) {
  const context = await browser.newContext({
    serviceWorkers: "block",
  });

  const urlValidator =
    options.validateUrl ||
    ((value) => validateUrl(value, { resolveDns: false }));

  try {
    await context.route("**/*", async (route) => {
      try {
        const requestUrl = route.request().url();

        await urlValidator(requestUrl);
        await route.continue();
      } catch (error) {
        try {
          await route.abort("blockedbyclient");
        } catch (abortError) {
          // The request may already have been handled.
        }
      }
    });

    const page = await context.newPage();

    // Diagnostic logging for redirects.
    page.on("response", (response) => {
      const status = response.status();

      if (status >= 300 && status < 400) {
        console.log("Redirect response:", {
          status,
          url: response.url(),
          location: response.headers()["location"],
        });
      }
    });

    page.setDefaultNavigationTimeout(30000);

    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    const pageTitle = await page.title();

    return {
      context,
      page,
      pageTitle,
      finalUrl: page.url(),
      httpStatus: response ? response.status() : null,
    };
  } catch (error) {
    await context.close();
    throw error;
  }
}

async function closeBrowser(browser, context) {
  try {
    if (context) {
      await context.close();
    }
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = {
  launchBrowser,
  openPage,
  closeBrowser,
};
