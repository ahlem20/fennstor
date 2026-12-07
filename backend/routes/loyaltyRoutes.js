// routes/loyaltyRoutes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

router.use(auth);
const { getLoyaltySettings, updateLoyaltySettings } = require("../controllers/loyaltyController");

router.get("/", getLoyaltySettings);
router.put("/", updateLoyaltySettings);

module.exports = router;
