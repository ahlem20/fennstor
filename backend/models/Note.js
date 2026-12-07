const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    storeId: { type: String, required: true, index: true },
    content: { type: String, required: true },
    authorName: { type: String, default: "Staff" },
    authorRole: { type: String, default: "user" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Note", noteSchema);
