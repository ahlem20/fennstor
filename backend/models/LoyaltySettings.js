const mongoose = require("mongoose");

const loyaltySettingsSchema = new mongoose.Schema(
  {
    storeId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, default: false },
    pointsPerCurrency: { type: Number, default: 1 },
    currencyPerPoint: { type: Number, default: 1 },
    offers: { type: [mongoose.Schema.Types.Mixed], default: [] },
    tiers: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LoyaltySettings", loyaltySettingsSchema);
