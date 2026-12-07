const express = require("express");
const AuditLog = require("../models/AuditLog");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth);

router.get("/", auth.requireRole("admin", "manager"), async (req, res) => {
  try {
    const storeId = req.user?.storeId || req.query.storeId;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }
    const limit = Math.min(Number(req.query.limit) || 100, 500);
    const logs = await AuditLog.find({ storeId: String(storeId) })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
