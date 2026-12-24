
/**
 * Calculate accessibility summary from axe-core results.
 */
function createSummary(results) {
  const violations = results.violations || [];
  const incomplete = results.incomplete || [];

  const summary = {
    totalViolations: violations.length,
    affectedNodes: 0,
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0,
    unknown: 0,
    incompleteCount: incomplete.length,
  };

  for (const violation of violations) {
    const impact = violation.impact || "unknown";

    // Count affected HTML elements
summary.affectedNodes += Array.isArray(violation.nodes)
  ? violation.nodes.length
  : 0;

    // Count violations by severity
    if (Object.prototype.hasOwnProperty.call(summary, impact)) {
      summary[impact]++;
    } else {
      summary.unknown++;
    }
  }

  return summary;
}

/**
 * Normalize raw axe-core results.
 */
function normalizeResults(url, pageTitle, results) {
  return {
    url,
    status: "completed",
    pageTitle,
    scannedAt: new Date().toISOString(),
    summary: createSummary(results),
    violations: results.violations || [],
    incomplete: results.incomplete || [],
    passes: results.passes || [],
    inapplicable: results.inapplicable || [],
  };
}

module.exports = {
  createSummary,
  normalizeResults,
};
