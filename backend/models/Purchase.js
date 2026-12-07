const mongoose = require("mongoose");

const purchaseSchema = new mongoose.Schema(
  {
    storeId: { type: String, required: true, index: true },
    productId: { type: String, default: null },
    productName: { type: String, default: "" },
    barcode: { type: String, default: "" },
    quantity: { type: Number, required: true },
    costPrice: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    supplierName: { type: String, default: "" },
    type: { type: String, default: "purchase" },
    sellerId: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Purchase", purchaseSchema);
