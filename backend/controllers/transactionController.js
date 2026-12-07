const Product = require("../models/Product");
const Transaction = require("../models/Transaction");
const { logAudit } = require("../utils/audit");

exports.createTransaction = async (req, res) => {
  try {
    const storeId = req.body.storeId || req.user?.storeId;
    const {
      barcode,
      productId,
      quantity = 1,
      transactionType = "sale",
      price,
      sellerId,
      clientId = null,
    } = req.body;

    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ error: "quantity must be a positive number" });
    }

    let product = null;
    if (productId) {
      product = await Product.findById(productId);
    } else if (barcode) {
      product = await Product.findOne({ storeId: String(storeId), barcode: String(barcode) });
    }

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (transactionType === "sale") {
      if (product.stock < qty) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      }
      product.stock -= qty;
      await product.save();
    } else if (transactionType === "purchase") {
      product.stock += qty;
      await product.save();
    }

    const unitPrice = price !== undefined ? Number(price) : Number(product.price || 0);
    const total = unitPrice * qty;

    const transaction = await Transaction.create({
      storeId: String(storeId),
      barcode: product.barcode || barcode || "",
      productId: String(product._id),
      productName: product.name,
      quantity: qty,
      returnedQuantity: 0,
      price: unitPrice,
      costPrice: Number(product.costPrice || 0),
      total,
      transactionType,
      sellerId: sellerId || req.user?.id || req.user?._id || null,
      clientId: clientId ? String(clientId) : null,
    });

    await logAudit({
      storeId,
      user: req.user,
      action: `transaction_${transactionType}`,
      targetId: transaction._id,
      details: { barcode: transaction.barcode, quantity: qty, total },
    });

    res.status(201).json({ transaction });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getTransactionsByStore = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }

    const transactions = await Transaction.find({ storeId: String(storeId) })
      .sort({ createdAt: -1 })
      .lean();
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.returnTransaction = async (req, res) => {
  try {
    const tx = await Transaction.findById(req.params.id);
    if (!tx) {
      return res.status(404).json({ error: "Transaction not found" });
    }
    if (tx.transactionType !== "sale") {
      return res.status(400).json({ error: "Only sale transactions can be returned" });
    }

    const qty = Number(req.body.quantity || 1);
    const reason = req.body.reason || "";
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ error: "Return quantity must be positive" });
    }

    const alreadyReturned = Number(tx.returnedQuantity || 0);
    const remaining = Number(tx.quantity) - alreadyReturned;
    if (qty > remaining) {
      return res.status(400).json({ error: `Cannot return ${qty}; only ${remaining} remaining` });
    }

    // Restore product stock
    let product = null;
    if (tx.productId) {
      product = await Product.findById(tx.productId);
    }
    if (!product && tx.barcode) {
      product = await Product.findOne({ storeId: tx.storeId, barcode: tx.barcode });
    }
    if (product) {
      product.stock += qty;
      await product.save();
    }

    tx.returnedQuantity = alreadyReturned + qty;
    await tx.save();

    const unitPrice = Number(tx.price || 0);
    const returnTransaction = await Transaction.create({
      storeId: tx.storeId,
      barcode: tx.barcode,
      productId: tx.productId,
      productName: tx.productName,
      quantity: qty,
      returnedQuantity: 0,
      price: unitPrice,
      costPrice: Number(tx.costPrice || 0),
      total: -(unitPrice * qty),
      transactionType: "return",
      parentTransactionId: String(tx._id),
      reason,
      sellerId: req.user?.id || req.user?._id || null,
      clientId: tx.clientId,
    });

    await logAudit({
      storeId: tx.storeId,
      user: req.user,
      action: "transaction_return",
      targetId: returnTransaction._id,
      details: { parentTransactionId: String(tx._id), quantity: qty, reason },
    });

    res.status(201).json({ returnTransaction, originalTransaction: tx });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
