const Scan = require('../models/scan.model');
const validateUrl = require('../utils/validateUrl');
const Finding = require('../models/findings.model');

const createScan = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        message: 'Website URL is required'
      });
    }

    const targetUrl = await validateUrl(url);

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
    return res.status(500).json({
      message: 'Failed to fetch scan'
    });
  }
};

const getScanFindings = async (req, res) => {
  try {
    const { id } = req.params;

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
    return res.status(500).json({
      message: 'Failed to fetch findings'
    });
  }
};

module.exports = { createScan, getAllScans, getScanById, getScanFindings };