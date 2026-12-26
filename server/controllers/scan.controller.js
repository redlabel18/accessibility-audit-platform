
const mongoose = require('mongoose');
const Scan = require('../models/scan.model');
const validateUrl = require('../utils/validateUrl');
const Finding = require('../models/findings.model');

// const processScanResults = require('../services/scanProcessor');
// const SCANNER_WORKER_URL = env.SCANNER_WORKER_URL;
// const SCANNER_WORKER_TOKEN = env.SCANNER_WORKER_TOKEN;
// const runScanInBackground = async (scanId, targetUrl) => {
//   try {
//     // Mark scan as running
//     await Scan.findByIdAndUpdate(scanId, {
//       status: 'running'
//     });

//     // Send URL to scanner worker
//     const response = await fetch(`${SCANNER_WORKER_URL}/internal/scan`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${SCANNER_WORKER_TOKEN}`
//       },
//       body: JSON.stringify({ url: targetUrl }),
//       signal: AbortSignal.timeout(120000)
//     });

//     const results = await response.json();

//     // Process successful or failed scanner results
//     await processScanResults(scanId, results);

//   } catch (error) {
//     console.error('Background scan error:', error.message);

//     await Scan.findByIdAndUpdate(scanId, {
//       status: 'failed',
//       errorMessage: error.message,
//       scannedAt: new Date()
//     });
//   }
// };
const createScan = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        message: 'Website URL must be a non-empty string'
      });
    }

    const { url } = req.body;

    if (typeof url !== 'string' || !url.trim()) {
      return res.status(400).json({
        message: 'Website URL must be a non-empty string'
      });
    }

    const targetUrl = await validateUrl(url.trim());

    const scan = await Scan.create({
      userId: req.user._id,
      targetUrl,
      status: 'pending'
    });

    return res.status(202).json({
      message: 'Scan request accepted',
      scan: {
        id: scan._id,
        targetUrl: scan.targetUrl,
        status: scan.status
      }
    });

  } catch (error) {
    return res.status(400).json({
      message: error.message
    });
  }
};

const getAllScans = async (req, res) => {
  try {
    const scans = await Scan.find({
      userId: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Scans fetched successfully',
      count: scans.length,
      scans
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch scans'
    });
  }
};


const getScanById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid scan ID'
      });
    }

    const scan = await Scan.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!scan) {
      return res.status(404).json({
        message: 'Scan not found'
      });
    }

    return res.status(200).json({
      message: 'Scan fetched successfully',
      scan
    });

  } catch (error) {
    if (error?.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid scan ID'
      });
    }

    return res.status(500).json({
      message: 'Failed to fetch scan'
    });
  }
};

const getScanFindings = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid scan ID'
      });
    }

    // Check whether scan exists and belongs to logged-in user
    const scan = await Scan.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!scan) {
      return res.status(404).json({
        message: 'Scan not found'
      });
    }

    const findings = await Finding.find({
      scanId: id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Findings fetched successfully',
      count: findings.length,
      findings
    });

  } catch (error) {
    if (error?.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid scan ID'
      });
    }

    return res.status(500).json({
      message: 'Failed to fetch findings'
    });
  }
};

module.exports = { createScan, getAllScans, getScanById, getScanFindings };