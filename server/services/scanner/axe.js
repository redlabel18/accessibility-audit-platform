
const AxeBuilder = require("@axe-core/playwright");

/**
 * Run axe-core accessibility analysis on a Playwright page.
 */
async function runAccessibilityScan(page) {
  const results = await new AxeBuilder({ page }).analyze();

  return {
    violations: results.violations,
    incomplete: results.incomplete,
    passes: results.passes,
    inapplicable: results.inapplicable,
  };
}

module.exports = {
  runAccessibilityScan,
};
