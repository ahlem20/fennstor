const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { getPrinters } = require("../controllers/printerController");

router.use(auth);
router.get("/", getPrinters);

module.exports = router;
