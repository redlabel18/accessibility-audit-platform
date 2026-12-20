
const mongoose = require('mongoose');

const findingSchema = new mongoose.Schema(
  {
    scanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scan',
      required: true
    },

    ruleId: {
      type: String,
      required: true
    },

    impact: {
      type: String,
      enum: ['critical', 'serious', 'moderate', 'minor', 'unknown'],
      default: 'unknown'
    },

    description: {
      type: String,
      required: true
    },

    help: {
      type: String,
      default: ''
    },

    helpUrl: {
      type: String,
      default: ''
    },

    nodes: [
      {
        target: [String],
        html: String,
        failureSummary: String
      }
    ]
  },
  { timestamps: true }
);

findingSchema.index({ scanId: 1, impact: 1 });

module.exports = mongoose.model('Finding', findingSchema);
