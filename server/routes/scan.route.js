const express = require('express');
const router = express.Router();

const { createScan,getAllScans,getScanById,getScanFindings  } = require('../controllers/scan.controller');
const protect = require('../middleware/auth.middleware');

router.post('/', protect, createScan);
router.get('/', protect, getAllScans);
router.get('/:id', protect, getScanById);      // Existing route for fetching a specific scan by ID     
router.get('/:id/findings', protect, getScanFindings); // New route for fetching findings of a specific scan 

module.exports = router;