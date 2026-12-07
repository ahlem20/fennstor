const Purchase = require("../models/Purchase");
const Product = require("../models/Product");

exports.addPurchase = async (req, res) => {
  try {
    const storeId = req.body.storeId || req.user?.storeId;
    const { productId, productName = "", barcode = "", quantity, costPrice = 0, price = 0, supplierName = "" } = req.body;

    if (!storeId || !quantity) {
      return res.status(400).json({ error: "storeId and quantity are required" });
    }

    const qty = Number(quantity);
    let product = null;
    if (productId) {
      product = await Product.findById(productId);
    } else if (barcode) {
      product = await Product.findOne({ storeId: String(storeId), barcode: String(barcode) });
    }

    if (product) {
      product.stock = Number(product.stock || 0) + qty;
      await product.save();
    }

    const unitCost = Number(costPrice || product?.costPrice || 0);
    const purchase = await Purchase.create({
      storeId: String(storeId),
      productId: product ? String(product._id) : productId || null,
      productName: productName || product?.name || "",
      barcode: barcode || product?.barcode || "",
      quantity: qty,
      costPrice: unitCost,
      price: Number(price || product?.price || 0),
      total: unitCost * qty,
      supplierName,
      type: "purchase",
      sellerId: req.user?.id || req.user?._id || null,
    });

    res.status(201).json(purchase);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPurchases = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    const filter = { type: "purchase" };
    if (storeId) filter.storeId = String(storeId);
    const purchases = await Purchase.find(filter).sort({ createdAt: -1 }).lean();
    res.json(purchases);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updatePurchase = async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates._id;
    const purchase = await Purchase.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();
    if (!purchase) {
      return res.status(404).json({ error: "Purchase not found" });
    }
    res.json(purchase);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deletePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findByIdAndDelete(req.params.id).lean();
    if (!purchase) {
      return res.status(404).json({ error: "Purchase not found" });
    }
    res.json({ message: "Purchase deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.sellProduct = async (req, res) => {
  try {
    const storeId = req.body.storeId || req.user?.storeId;
    const { productId, barcode, quantity = 1, price } = req.body;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }

    const qty = Number(quantity);
    let product = null;
    if (productId) {
      product = await Product.findById(productId);
    } else if (barcode) {
      product = await Product.findOne({ storeId: String(storeId), barcode: String(barcode) });
    }

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (product.stock < qty) {
      return res.status(400).json({ error: "Insufficient stock" });
    }

    product.stock -= qty;
    await product.save();

    const unitPrice = price !== undefined ? Number(price) : Number(product.price || 0);
    const sale = await Purchase.create({
      storeId: String(storeId),
      productId: String(product._id),
      productName: product.name,
      barcode: product.barcode,
      quantity: qty,
      costPrice: Number(product.costPrice || 0),
      price: unitPrice,
      total: unitPrice * qty,
      type: "sale",
      sellerId: req.user?.id || req.user?._id || null,
    });

    res.status(201).json(sale);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getSales = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    const filter = { type: "sale" };
    if (storeId) filter.storeId = String(storeId);
    const sales = await Purchase.find(filter).sort({ createdAt: -1 }).lean();
    res.json(sales);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
