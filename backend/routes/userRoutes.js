const express = require("express");
const router = express.Router();
const {
  createUser,
  getUsersByStore,
  logout,
  loginUser,
} = require("../controllers/userController");

const auth = require("../middleware/auth");

router.post("/create", createUser); // Keeping public for initial signup
router.get("/store", auth, getUsersByStore);
router.post("/logout", auth, logout);
router.post("/login", loginUser);

module.exports = router;
