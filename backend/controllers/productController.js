const Product = require("../models/Product");
const { logAudit } = require("../utils/audit");

exports.addProduct = async (req, res) => {
  try {
    const storeId = req.body.storeId || req.user?.storeId;
    const { name, category = "", barcode = "", price, costPrice = 0, stock = 0, minStock = 5, description = "" } = req.body;

    if (!storeId || !name || price === undefined || price === null || price === "") {
      return res.status(400).json({ error: "storeId, name, and price are required" });
    }

    const product = await Product.create({
      storeId: String(storeId),
      name: name.trim(),
      category: String(category || "").trim(),
      barcode: String(barcode || "").trim(),
      price: Number(price),
      costPrice: Number(costPrice) || 0,
      stock: Number(stock) || 0,
      minStock: Number(minStock) || 5,
      description,
    });

    await logAudit({
      storeId,
      user: req.user,
      action: "product_created",
      targetId: product._id,
      details: { name: product.name, barcode: product.barcode },
    });

    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getProductsByStore = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }

    const products = await Product.find({ storeId: String(storeId) }).sort({ createdAt: -1 }).lean();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates._id;
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.costPrice !== undefined) updates.costPrice = Number(updates.costPrice);
    if (updates.stock !== undefined) updates.stock = Number(updates.stock);
    if (updates.minStock !== undefined) updates.minStock = Number(updates.minStock);

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    await logAudit({
      storeId: product.storeId,
      user: req.user,
      action: "product_updated",
      targetId: product._id,
      details: updates,
    });

    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id).lean();
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    await logAudit({
      storeId: product.storeId,
      user: req.user,
      action: "product_deleted",
      targetId: product._id,
      details: { name: product.name, barcode: product.barcode },
    });

    res.json({ message: "Product deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getProductByBarcode = async (req, res) => {
  try {
    const { barcode } = req.params;
    const storeId = req.query.storeId || req.user?.storeId;
    const filter = { barcode: String(barcode) };
    if (storeId) filter.storeId = String(storeId);

    const product = await Product.findOne(filter).lean();
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.searchProducts = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    const q = String(req.query.q || req.query.query || "").trim();
    const filter = {};
    if (storeId) filter.storeId = String(storeId);
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { barcode: regex }, { category: regex }];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
