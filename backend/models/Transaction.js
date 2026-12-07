const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    storeId: { type: String, required: true, index: true },
    barcode: { type: String, default: "" },
    productId: { type: String, default: null },
    productName: { type: String, default: "" },
    quantity: { type: Number, required: true },
    returnedQuantity: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
    costPrice: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    transactionType: { type: String, default: "sale" },
    parentTransactionId: { type: String, default: null },
    reason: { type: String, default: "" },
    sellerId: { type: String, default: null },
    clientId: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
