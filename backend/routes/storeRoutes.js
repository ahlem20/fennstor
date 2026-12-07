const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  createStore,
  getStoresByOwner,
  updateStore,
  getStoreById
} = require("../controllers/storeController");

// Create store (public for signup)
router.post("/", createStore);

router.use(auth);

// Get stores (protected)
router.get("/", getStoresByOwner);
router.get("/:id", getStoreById);
router.patch("/:id", updateStore);

module.exports = router;
