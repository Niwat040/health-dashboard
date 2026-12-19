const express = require("express");
const {
  register,
  login
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const { loginLimiter } = require("../middleware/rateLimitMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", loginLimiter, login);

router.get("/me", protect, (req, res) => {
  res.status(200).json({
    user: req.user
  });
});

module.exports = router;