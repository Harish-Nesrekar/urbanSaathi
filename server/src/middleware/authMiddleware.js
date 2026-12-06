
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const AUTH_COOKIE_NAMES = {
  ADMIN: "urbanSaathiAdminToken",
  EMPLOYEE: "urbanSaathiEmployeeToken",
  CITIZEN: "urbanSaathiCitizenToken",
};

const authenticateToken = (expectedRoles) => {
  const roles = (Array.isArray(expectedRoles)
    ? expectedRoles
    : [expectedRoles]
  ).map((role) => String(role || "").toUpperCase());

  if (
    roles.length === 0 ||
    roles.some((role) => !AUTH_COOKIE_NAMES[role])
  ) {
    throw new Error(
      "authenticateToken requires ADMIN, EMPLOYEE, CITIZEN, or an array of these roles"
    );
  }

  return async (req, res, next) => {
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured.");
      return res.status(500).json({
        message: "Authentication service is not configured",
      });
    }

    // Find a valid token whose cookie and JWT role match.
    let decoded = null;
    let authenticatedRole = null;

    for (const role of roles) {
      const token = req.cookies?.[AUTH_COOKIE_NAMES[role]];

      if (!token) continue;

      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (
          payload &&
          typeof payload === "object" &&
          Number.isInteger(Number(payload.id)) &&
          Number(payload.id) > 0 &&
          String(payload.role || "").toUpperCase() === role
        ) {
          decoded = payload;
          authenticatedRole = role;
          break;
        }
      } catch {
        // Try another allowed role's cookie.
      }
    }

    if (!decoded || !authenticatedRole) {
      return res.status(401).json({
        message: "Authentication session is required or invalid",
      });
    }

    try {
      const [users] = await db.query(
        `SELECT id, role, status
         FROM users
         WHERE id = ?
         LIMIT 1`,
        [Number(decoded.id)]
      );

      if (users.length === 0) {
        return res.status(401).json({
          message: "Account not found",
        });
      }

      const user = users[0];

      if (user.status !== "ACTIVE") {
        return res.status(403).json({
          message: "Your account is not active",
        });
      }

      if (
        String(user.role).toUpperCase() !== authenticatedRole
      ) {
        return res.status(403).json({
          message: "You do not have access to this panel",
        });
      }

      req.user = {
        id: user.id,
        role: user.role,
      };

      req.authRole = authenticatedRole;

      return next();
    } catch (error) {
      console.error(
        "Authentication database check failed:",
        error.message
      );

      return res.status(500).json({
        message: "Unable to verify your account",
      });
    }
  };
};

module.exports = {
  authenticateToken,
};
