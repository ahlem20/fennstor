const express = require("express");
const {
  createTransaction,
  getTransactionsByStore,
  returnTransaction,
} = require("../controllers/transactionController");

const router = express.Router();
const auth = require("../middleware/auth");

router.use(auth);

// Create transaction (storeId in body)
router.post("/", createTransaction);

// Get transactions in a store (storeId as query param)
router.get("/", getTransactionsByStore);

// Return / refund a sale transaction
router.post("/:id/return", returnTransaction);

module.exports = router;
