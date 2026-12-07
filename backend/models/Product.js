const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    storeId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, default: "", trim: true },
    barcode: { type: String, default: "", trim: true, index: true },
    price: { type: Number, required: true, default: 0 },
    costPrice: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    minStock: { type: Number, default: 5 },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
