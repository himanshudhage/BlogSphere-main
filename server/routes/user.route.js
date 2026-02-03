const express = require("express");
const { verifyUser } = require("../middleware/user.mid");
const {
  getCurrentUser,
  register,
  login,
  logout
} = require("../controllers/user.controller");

const router = express.Router();

router.get("/", verifyUser, getCurrentUser);
router.post("/register", register);
router.post("/login", login);
router.get("/logout", logout);

module.exports = router;

