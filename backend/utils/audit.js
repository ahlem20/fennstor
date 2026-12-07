const AuditLog = require("../models/AuditLog");

async function logAudit({ storeId, user, action, targetId = null, details = {} }) {
  try {
    if (!storeId || !action) return;
    await AuditLog.create({
      storeId: String(storeId),
      userId: user?._id ? String(user._id) : user?.id ? String(user.id) : null,
      username: user?.username || "system",
      role: user?.role || "unknown",
      action,
      targetId: targetId ? String(targetId) : null,
      details,
    });
  } catch (err) {
    console.warn("Audit log failed:", err.message);
  }
}

module.exports = { logAudit };
