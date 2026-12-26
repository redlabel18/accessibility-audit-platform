require("dotenv").config();
const express = require("express");
const crypto = require("node:crypto");

const { scanWebsite } = require("./services/scanner/scanner");
const { validateUrl } = require("./services/scanner/urlValidator");

const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));

const PORT = Number(process.env.PORT || 5100);
const WORKER_TOKEN = process.env.SCANNER_WORKER_TOKEN;

let scanRunning = false;

function authenticateWorker(req, res, next) {
  if (!WORKER_TOKEN) {
    return res.status(503).json({
      error: "Scanner worker authentication is not configured.",
    });
  }

  const authorization = req.headers.authorization || "";
  const suppliedToken = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  const expected = Buffer.from(WORKER_TOKEN);
  const supplied = Buffer.from(suppliedToken);

  if (
    expected.length !== supplied.length ||
    !crypto.timingSafeEqual(expected, supplied)
  ) {
    return res.status(401).json({
      error: "Unauthorized scanner request.",
    });
  }

  next();
}

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "accessibility-scanner",
  });
});

app.post("/internal/scan", authenticateWorker, async (req, res) => {
  const { url } = req.body || {};

  if (typeof url !== "string" || !url.trim()) {
    return res.status(400).json({
      error: "A website URL is required.",
    });
  }

  if (scanRunning) {
    return res.status(429).json({
      error: "A scan is already running. Try again later.",
    });
  }

  let safeUrl;

  try {
    safeUrl = await validateUrl(url.trim(), {
      resolveDns: false,
    });
  } catch (error) {
    return res.status(400).json({
      error: error.message,
    });
  }

  scanRunning = true;

  try {
    const result = await scanWebsite(safeUrl);

    return res.status(
      result.status === "completed" ? 200 : 422
    ).json(result);

  } catch (error) {
    console.error("Scanner worker error:", error.message);

    return res.status(500).json({
      error: "The accessibility scan could not be completed.",
    });

  } finally {
    scanRunning = false;
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Scanner worker listening on port ${PORT}`);
});
