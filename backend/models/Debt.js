const mongoose = require("mongoose");

const debtSchema = new mongoose.Schema(
  {
    storeId: { type: String, required: true, index: true },
    partyName: { type: String, required: true, trim: true },
    partyType: { type: String, default: "client" },
    amount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    dueDate: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Debt", debtSchema);
