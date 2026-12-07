// routes/debtRoutes.js
const express = require("express");
const router = express.Router();
const debtController = require("../controllers/debtController");
const auth = require("../middleware/auth");

router.use(auth);

router.post("/", debtController.createDebt);
router.get("/", debtController.getDebtsByStore);
router.put("/:id", debtController.updateDebt);
router.delete("/:id", debtController.deleteDebt);

module.exports = router;
