
const express = require("express");
const router = express.Router();

const {
  registerCitizen,
  verifyCitizenEmail,
  resendVerificationCode,
  loginCitizen,
  loginAdmin,
  loginEmployee,
  logout,
  sendCitizenPasswordResetOtp,
  verifyCitizenPasswordResetOtp,
  resetCitizenPassword,
} = require("../controllers/authController");

const { authenticateToken } = require("../middleware/authMiddleware");

// Citizen authentication
router.post("/register", registerCitizen);
router.post("/verify-email", verifyCitizenEmail);
router.post("/resend-verification", resendVerificationCode);
router.post("/login", loginCitizen);

// Citizen password reset
router.post("/forgot-password", sendCitizenPasswordResetOtp);
router.post("/verify-reset-otp", verifyCitizenPasswordResetOtp);
router.post("/reset-password", resetCitizenPassword);

// Admin and Employee login
router.post("/admin-login", loginAdmin);
router.post("/employee-login", loginEmployee);

// Role-specific logout
router.post(
  "/citizen/logout",
  authenticateToken("CITIZEN"),
  logout
);

router.post(
  "/admin/logout",
  authenticateToken("ADMIN"),
  logout
);

router.post(
  "/employee/logout",
  authenticateToken("EMPLOYEE"),
  logout
);

module.exports = router;
