
const express = require("express");
const { authenticateToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// Citizen verification
router.get(
  "/citizen",
  authenticateToken("CITIZEN"),
  authorizeRoles("CITIZEN"),
  (req, res) => {
    res.json({
      message: "Citizen access verified",
      user: req.user,
    });
  }
);

// Employee verification
router.get(
  "/employee",
  authenticateToken("EMPLOYEE"),
  authorizeRoles("EMPLOYEE"),
  (req, res) => {
    res.json({
      message: "Employee access verified",
      user: req.user,
    });
  }
);

// Admin verification
router.get(
  "/admin",
  authenticateToken("ADMIN"),
  authorizeRoles("ADMIN"),
  (req, res) => {
    res.json({
      message: "Admin access verified",
      user: req.user,
    });
  }
);

module.exports = router;
