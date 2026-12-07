const express = require("express");
const {
  addPurchase,
  getPurchases,
  deletePurchase,
  sellProduct,
  updatePurchase,
  getSales,
} = require("../controllers/purchaseController");

const router = express.Router();
const auth = require("../middleware/auth");

router.use(auth);

// Add new purchase
router.post("/", addPurchase);

// Sell product
router.post("/sell", sellProduct);

// Get all purchases with optional filters
router.get("/", getPurchases);

// Update a purchase
router.put("/:id", updatePurchase);

// Delete a purchase
router.delete("/:id", deletePurchase);

// Get all sales
router.get("/sell", getSales);
module.exports = router;
