const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    storeId: { type: String, required: true, index: true },
    userId: { type: String, default: null },
    username: { type: String, default: "system" },
    role: { type: String, default: "unknown" },
    action: { type: String, required: true },
    targetId: { type: String, default: null },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
