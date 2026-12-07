const Store = require("../models/Store");
const User = require("../models/User");

exports.createStore = async (req, res) => {
  try {
    const { name, description = "", ownerId, invoiceSettings = {} } = req.body;
    if (!name || !ownerId) {
      return res.status(400).json({ error: "Store name and ownerId are required" });
    }

    const store = await Store.create({
      name: name.trim(),
      description,
      ownerId: String(ownerId),
      invoiceSettings,
    });

    // Link owner user to this store if not already linked
    await User.findByIdAndUpdate(ownerId, { storeId: String(store._id) }).catch(() => {});

    res.status(201).json({
      message: "Store created successfully",
      store,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getStoresByOwner = async (req, res) => {
  try {
    const ownerId = req.query.ownerId || req.user?.id || req.user?._id;
    const filter = ownerId ? { ownerId: String(ownerId) } : {};
    const stores = await Store.find(filter).sort({ createdAt: -1 }).lean();
    res.json(stores);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getStoreById = async (req, res) => {
  try {
    const store = await Store.findById(req.params.id).lean();
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }
    res.json(store);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateStore = async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates._id;

    const store = await Store.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }
    res.json(store);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
