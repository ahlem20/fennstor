const Expense = require("../models/Expense");

exports.createExpense = async (req, res) => {
  try {
    const storeId = req.body.storeId || req.user?.storeId;
    const { title, amount, category = "Other", description = "", date } = req.body;

    if (!storeId || !title || amount === undefined || amount === null || amount === "") {
      return res.status(400).json({ error: "storeId, title, and amount are required" });
    }

    const expense = await Expense.create({
      storeId: String(storeId),
      title: title.trim(),
      amount: Number(amount),
      category,
      description,
      date: date || new Date().toISOString().split("T")[0],
    });

    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getExpenses = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }
    const expenses = await Expense.find({ storeId: String(storeId) }).sort({ createdAt: -1 }).lean();
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id).lean();
    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }
    res.json({ message: "Expense deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
