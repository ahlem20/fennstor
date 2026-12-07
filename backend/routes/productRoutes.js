const express = require("express");
const {
  addProduct,
  getProductsByStore,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductByBarcode,
  searchProducts,
} = require("../controllers/productController");

const router = express.Router();
const auth = require("../middleware/auth");

// Apply auth middleware to all routes
router.use(auth);

// Add product (storeId must be in body)
router.post("/", addProduct);

// Search (must be before /products/:id)
router.get("/products/search", searchProducts);

// Get a product by ID
router.get("/products/:id", getProductById);

// Get all products in a store (storeId as query param)
router.get("/products", getProductsByStore);

// Update & Delete
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

// GET /products/:barcode
router.get("/:barcode", getProductByBarcode);

module.exports = router;
