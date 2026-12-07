const LoyaltySettings = require("../models/LoyaltySettings");

exports.getLoyaltySettings = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }

    let settings = await LoyaltySettings.findOne({ storeId: String(storeId) }).lean();
    if (!settings) {
      settings = await LoyaltySettings.create({
        storeId: String(storeId),
        enabled: false,
        pointsPerCurrency: 1,
        currencyPerPoint: 1,
        offers: [],
        tiers: [],
      });
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateLoyaltySettings = async (req, res) => {
  try {
    const storeId = req.body.storeId || req.user?.storeId;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }

    const updates = { ...req.body };
    delete updates._id;
    updates.storeId = String(storeId);

    const settings = await LoyaltySettings.findOneAndUpdate(
      { storeId: String(storeId) },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
