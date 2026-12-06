
const express = require("express");
const router = express.Router();

const { authenticateToken } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

const complaintController = require("../controllers/complaintController");
const attachmentController = require("../controllers/complaintAttachmentController");



// Citizen complaints
router.get(
  "/my",
  authenticateToken("CITIZEN"),
  authorizeRoles("CITIZEN"),
  complaintController.getMyComplaints
);

// Employee department complaints
router.get(
  "/department",
  authenticateToken("EMPLOYEE"),
  authorizeRoles("EMPLOYEE"),
  complaintController.getDepartmentComplaints
);

// Get active departments for Citizen complaint form
router.get(
  "/departments",
  authenticateToken("CITIZEN"),
  authorizeRoles("CITIZEN"),
  complaintController.getCitizenDepartments
);

// Get one complaint's details — Citizen only, with ownership validation.
router.get(
  "/:complaintId",
  authenticateToken("CITIZEN"),
  authorizeRoles("CITIZEN"),
  complaintController.getComplaintDetails
);

// Get complaint attachment — all authenticated roles
router.get(
  "/:complaintId/attachments/:attachmentId",
  authenticateToken(["CITIZEN", "ADMIN", "EMPLOYEE"]),
  authorizeRoles("CITIZEN", "ADMIN", "EMPLOYEE"),
  attachmentController.getAttachment
);

// Create complaint — Citizen only
router.post(
  "/",
  authenticateToken("CITIZEN"),
  authorizeRoles("CITIZEN"),
  complaintController.createComplaint
);

// Get all complaints — Admin only
router.get(
  "/",
  authenticateToken("ADMIN"),
  authorizeRoles("ADMIN"),
  complaintController.getAllComplaints
);

// Upload complaint attachments — Citizen only
router.post(
  "/:complaintId/attachments",
  authenticateToken("CITIZEN"),
  authorizeRoles("CITIZEN"),
  upload.array("images", 3),
  attachmentController.uploadAttachments
);

// Update complaint status — Admin only
router.patch(
  "/:complaintId/status",
  authenticateToken("ADMIN"),
  authorizeRoles("ADMIN"),
  complaintController.updateComplaintStatus
);

// Update department complaint status — Employee only
router.patch(
  "/department/:complaintId/status",
  authenticateToken("EMPLOYEE"),
  authorizeRoles("EMPLOYEE"),
  complaintController.updateDepartmentComplaintStatus
);

module.exports = router;
