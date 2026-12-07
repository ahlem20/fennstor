// routes/clientRoutes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

router.use(auth);
const { createClient, getClientsByStore, updateClientPoints } = require("../controllers/clientController");

router.post("/", createClient);
router.get("/", getClientsByStore);
router.patch("/points", updateClientPoints);

module.exports = router;
