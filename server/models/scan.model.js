const mongoose = require("mongoose");

const scanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    targetUrl: {
      type: String,
      required: true,
      trim: true,
    },

    pageTitle: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "running", "completed", "failed"],
      default: "pending",
    },

    summary: {
      totalViolations: { type: Number, default: 0 },
      affectedNodes: { type: Number, default: 0 },
      critical: { type: Number, default: 0 },
      serious: { type: Number, default: 0 },
      moderate: { type: Number, default: 0 },
      minor: { type: Number, default: 0 },
      unknown: { type: Number, default: 0 },
      incompleteCount: { type: Number, default: 0 },
    },

    scannedAt: {
      type: Date,
    },

    errorMessage: {
      type: String,
      default: null,
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    nextAttemptAt: {
      type: Date,
      default: Date.now,
    },

    lockedAt: {
      type: Date,
      default: null,
    },

    lockExpiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

scanSchema.index({ userId: 1, createdAt: -1 });
scanSchema.index({ status: 1, nextAttemptAt: 1, createdAt: 1 });

module.exports = mongoose.model("Scan", scanSchema);
