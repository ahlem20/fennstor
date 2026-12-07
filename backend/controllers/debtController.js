const Debt = require("../models/Debt");
const { logAudit } = require("../utils/audit");

exports.createDebt = async (req, res) => {
  try {
    const storeId = req.body.storeId || req.user?.storeId;
    const { partyName, partyType = "client", amount, paidAmount = 0, dueDate = "", description = "" } = req.body;

    if (!storeId || !partyName || amount === undefined || amount === null) {
      return res.status(400).json({ error: "storeId, partyName, and amount are required" });
    }

    const debt = await Debt.create({
      storeId: String(storeId),
      partyName: partyName.trim(),
      partyType,
      amount: Number(amount),
      paidAmount: Number(paidAmount) || 0,
      dueDate,
      description,
    });

    await logAudit({
      storeId,
      user: req.user,
      action: "debt_created",
      targetId: debt._id,
      details: { partyName: debt.partyName, amount: debt.amount },
    });

    res.status(201).json(debt);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getDebtsByStore = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }
    const debts = await Debt.find({ storeId: String(storeId) }).sort({ createdAt: -1 }).lean();
    res.json(debts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateDebt = async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates._id;
    if (updates.amount !== undefined) updates.amount = Number(updates.amount);
    if (updates.paidAmount !== undefined) updates.paidAmount = Number(updates.paidAmount);

    const debt = await Debt.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!debt) {
      return res.status(404).json({ error: "Debt not found" });
    }
    res.json(debt);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteDebt = async (req, res) => {
  try {
    const debt = await Debt.findByIdAndDelete(req.params.id).lean();
    if (!debt) {
      return res.status(404).json({ error: "Debt not found" });
    }
    res.json({ message: "Debt deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
