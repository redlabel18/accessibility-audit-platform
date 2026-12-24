
const Scan = require('../models/scan.model');
const Finding = require('../models/findings.model');

const processScanResults = async (scanId, results) => {
  try {
    const scan = await Scan.findById(scanId);

    if (!scan) {
      throw new Error('Scan not found');
    }

    // Handle scanner-reported failures.
    if (!results || results.status !== 'completed') {
      throw new Error(
        results?.error || 'Scanner failed to complete the scan'
      );
    }

    // Validate successful scanner results.
    if (
      !results.summary ||
      !Array.isArray(results.violations)
    ) {
      throw new Error('Invalid scanner results');
    }

    // Prepare findings for MongoDB.
    const findingData = results.violations.map((violation) => {
      if (!violation.id || !violation.description) {
        throw new Error('Invalid violation data received');
      }

      return {
        scanId: scan._id,
        ruleId: violation.id,
        impact: violation.impact || 'unknown',
        description: violation.description,
        help: violation.help || '',
        helpUrl: violation.helpUrl || '',
        nodes: violation.nodes || []
      };
    });

    // Replace previous findings for this scan.
    await Finding.deleteMany({ scanId: scan._id });

    if (findingData.length > 0) {
      await Finding.insertMany(findingData);
    }

    // Update scan information.
    scan.pageTitle = results.pageTitle || '';
    scan.summary = results.summary;
    scan.status = 'completed';
    scan.scannedAt = results.scannedAt
      ? new Date(results.scannedAt)
      : new Date();
    scan.errorMessage = null;

    await scan.save();

    return scan;

  } catch (error) {
    await Scan.findByIdAndUpdate(scanId, {
      status: 'failed',
      errorMessage: error.message,
      scannedAt: new Date()
    });

    throw error;
  }
};

module.exports = processScanResults;
