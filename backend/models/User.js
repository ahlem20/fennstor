const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, default: "user", trim: true },
    storeId: { type: String, default: null, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
