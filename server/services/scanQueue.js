const Scan = require("../models/scan.model");
const env = require("../config/env");
const processScanResults = require("./scanProcessor");

const POLL_INTERVAL = 2000;
const MAX_ATTEMPTS = 3;
const LOCK_DURATION = 180000;

let isProcessing = false;

const clearLock = {
  lockedAt: null,
  lockExpiresAt: null,
};

const markFailed = async (scanId, message) => {
  await Scan.findByIdAndUpdate(scanId, {
    status: "failed",
    errorMessage: message,
    scannedAt: new Date(),
    ...clearLock,
  });
};

const retryOrFail = async (scan, message) => {
  if (scan.attempts >= MAX_ATTEMPTS) {
    await markFailed(scan._id, message);
    return;
  }

  const delay = 5000 * 2 ** (scan.attempts - 1);

  await Scan.findByIdAndUpdate(scan._id, {
    status: "pending",
    errorMessage: message,
    nextAttemptAt: new Date(Date.now() + delay),
    ...clearLock,
  });
};
const recoverStaleScans = async () => {
  const now = new Date();

  const result = await Scan.updateMany(
    {
      status: "running",
      $or: [
        { lockExpiresAt: { $lte: now } },
        { lockExpiresAt: null },
        { lockExpiresAt: { $exists: false } },
      ],
    },
    {
      $set: {
        status: "pending",
        nextAttemptAt: now,
        lockedAt: null,
        lockExpiresAt: null,
        errorMessage: "Previous scan interrupted. Requeued for retry.",
      },
    },
  );

  if (result.modifiedCount > 0) {
    console.log(`Recovered ${result.modifiedCount} interrupted scans`);
  }
};
const claimNextScan = async () => {
  const now = new Date();

  return Scan.findOneAndUpdate(
    {
      status: "pending",
      $or: [
        { nextAttemptAt: { $lte: now } },
        { nextAttemptAt: { $exists: false } },
      ],
    },
    {
      $set: {
        status: "running",
        lockedAt: now,
        lockExpiresAt: new Date(now.getTime() + LOCK_DURATION),
      },
      $inc: { attempts: 1 },
    },
    {
      sort: { createdAt: 1 },
      returnDocument: "after",
    },
  );
};

const processNextScan = async () => {
  const scan = await claimNextScan();

  if (!scan) return;

  console.log(`Processing scan: ${scan._id}`);

  let response;
  let results;

  try {
    response = await fetch(`${env.SCANNER_WORKER_URL}/internal/scan`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.SCANNER_WORKER_TOKEN}`,
      },
      body: JSON.stringify({ url: scan.targetUrl }),
      signal: AbortSignal.timeout(120000),
    });

    results = await response.json();
  } catch (error) {
    console.error("Scanner request error:", error.message);
    await retryOrFail(scan, error.message);
    return;
  }

  if (response.status === 422) {
    await markFailed(
      scan._id,
      results.error || "Scanner could not complete this scan",
    );
    return;
  }

  if (!response.ok) {
    await retryOrFail(
      scan,
      results.error || `Scanner returned HTTP ${response.status}`,
    );
    return;
  }

  if (!results || results.status !== "completed") {
    await markFailed(scan._id, results?.error || "Invalid scanner result");
    return;
  }

  try {
    await processScanResults(scan._id, results);

    await Scan.findByIdAndUpdate(scan._id, clearLock);

    console.log(`Scan completed: ${scan._id}`);
  } catch (error) {
    console.error("Result processing error:", error.message);
    await markFailed(scan._id, error.message);
  }
};

const startScanQueue = async () => {
  await recoverStaleScans();

  const poll = async () => {
    if (isProcessing) return;

    isProcessing = true;

    try {
      await processNextScan();
    } catch (error) {
      console.error("Scan queue error:", error.message);
    } finally {
      isProcessing = false;
    }
  };

  poll();
  setInterval(poll, POLL_INTERVAL);

  console.log("Scan queue dispatcher started");
};

module.exports = startScanQueue;
