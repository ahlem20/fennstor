const express = require("express");
const fs = require("fs");
const path = require("path");
const auth = require("../middleware/auth");
const { logAudit } = require("../utils/audit");

const Store = require("../models/Store");
const User = require("../models/User");
const Product = require("../models/Product");
const Transaction = require("../models/Transaction");
const Debt = require("../models/Debt");
const Expense = require("../models/Expense");
const Client = require("../models/Client");
const LoyaltySettings = require("../models/LoyaltySettings");
const Note = require("../models/Note");
const Purchase = require("../models/Purchase");

const router = express.Router();

function getBackupDir() {
  const dir = process.env.BACKUP_DIR || path.join(__dirname, "..", "backups");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

async function buildSnapshot(storeId) {
  const filter = storeId ? { storeId: String(storeId) } : {};
  const storeFilter = storeId ? { _id: storeId } : {};

  const [stores, users, products, transactions, debts, expenses, clients, loyaltySettings, notes, purchases] =
    await Promise.all([
      Store.find(storeFilter).lean(),
      User.find(filter).select("-password").lean(),
      Product.find(filter).lean(),
      Transaction.find(filter).lean(),
      Debt.find(filter).lean(),
      Expense.find(filter).lean(),
      Client.find(filter).lean(),
      LoyaltySettings.find(filter).lean(),
      Note.find(filter).lean(),
      Purchase.find(filter).lean(),
    ]);

  return {
    exportedAt: new Date().toISOString(),
    storeId: storeId || "all",
    collections: {
      stores,
      users,
      products,
      transactions,
      debts,
      expenses,
      clients,
      loyaltySettings,
      notes,
      purchases,
    },
  };
}

function ensureDailyBackup() {
  // No-op for MongoDB Atlas; manual/API backups are stored in BACKUP_DIR
}

router.use(auth);

router.get("/list", auth.requireRole("admin", "manager"), (req, res) => {
  try {
    const backupDir = getBackupDir();
    const files = fs
      .readdirSync(backupDir)
      .filter((f) => f.endsWith(".json") || f.endsWith(".db") || f.endsWith(".bak"))
      .map((name) => {
        const stat = fs.statSync(path.join(backupDir, name));
        return {
          name,
          sizeBytes: stat.size,
          createdAt: stat.mtime.toISOString(),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json(files);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/create", auth.requireRole("admin", "manager"), async (req, res) => {
  try {
    const storeId = req.user?.storeId || req.body?.storeId;
    const snapshot = await buildSnapshot(storeId);
    const backupDir = getBackupDir();
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `manual-${stamp}.json`;
    const dest = path.join(backupDir, filename);
    fs.writeFileSync(dest, JSON.stringify(snapshot, null, 2), "utf8");
    const stat = fs.statSync(dest);

    await logAudit({
      storeId: storeId || "system",
      user: req.user,
      action: "backup_created",
      details: { filename, sizeBytes: stat.size },
    });

    res.status(201).json({
      message: "Backup created",
      backup: { name: filename, sizeBytes: stat.size, createdAt: stat.mtime.toISOString() },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/download", auth.requireRole("admin", "manager"), async (req, res) => {
  try {
    const storeId = req.user?.storeId || req.query?.storeId;
    const snapshot = await buildSnapshot(storeId);
    const stamp = new Date().toISOString().slice(0, 10);
    res.setHeader("Content-Disposition", `attachment; filename="fennstor-backup-${stamp}.json"`);
    res.setHeader("Content-Type", "application/json");
    res.send(JSON.stringify(snapshot, null, 2));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/restore", auth.requireRole("admin"), async (req, res) => {
  try {
    const { filename } = req.body;
    if (!filename || filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
      return res.status(400).json({ error: "Invalid backup filename" });
    }
    const backupDir = getBackupDir();
    const source = path.join(backupDir, filename);
    if (!fs.existsSync(source)) {
      return res.status(404).json({ error: "Backup file not found" });
    }

    const raw = fs.readFileSync(source, "utf8");
    const snapshot = JSON.parse(raw);
    const cols = snapshot.collections || {};
    const storeId = req.user?.storeId || snapshot.storeId;

    if (storeId && storeId !== "all") {
      await Promise.all([
        Product.deleteMany({ storeId }),
        Transaction.deleteMany({ storeId }),
        Debt.deleteMany({ storeId }),
        Expense.deleteMany({ storeId }),
        Client.deleteMany({ storeId }),
        LoyaltySettings.deleteMany({ storeId }),
        Note.deleteMany({ storeId }),
        Purchase.deleteMany({ storeId }),
      ]);
    }

    if (Array.isArray(cols.products) && cols.products.length) await Product.insertMany(cols.products, { ordered: false }).catch(() => {});
    if (Array.isArray(cols.transactions) && cols.transactions.length) await Transaction.insertMany(cols.transactions, { ordered: false }).catch(() => {});
    if (Array.isArray(cols.debts) && cols.debts.length) await Debt.insertMany(cols.debts, { ordered: false }).catch(() => {});
    if (Array.isArray(cols.expenses) && cols.expenses.length) await Expense.insertMany(cols.expenses, { ordered: false }).catch(() => {});
    if (Array.isArray(cols.clients) && cols.clients.length) await Client.insertMany(cols.clients, { ordered: false }).catch(() => {});
    if (Array.isArray(cols.loyaltySettings) && cols.loyaltySettings.length) await LoyaltySettings.insertMany(cols.loyaltySettings, { ordered: false }).catch(() => {});
    if (Array.isArray(cols.notes) && cols.notes.length) await Note.insertMany(cols.notes, { ordered: false }).catch(() => {});
    if (Array.isArray(cols.purchases) && cols.purchases.length) await Purchase.insertMany(cols.purchases, { ordered: false }).catch(() => {});

    await logAudit({
      storeId: storeId || "system",
      user: req.user,
      action: "backup_restored",
      details: { filename },
    });

    res.json({ message: "Backup restored successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = { router, ensureDailyBackup };
