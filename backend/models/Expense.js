const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    storeId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    category: { type: String, default: "Other" },
    description: { type: String, default: "" },
    date: { type: String, default: () => new Date().toISOString().split("T")[0] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Expense", expenseSchema);
