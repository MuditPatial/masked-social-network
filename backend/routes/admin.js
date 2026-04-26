const router     = require("express").Router();
const protect    = require("../middleware/auth");
const adminOnly  = require("../middleware/admin");
const {
  getReports, banUser, unbanUser, deletePost,
  resolveReport, getAllUsers, createReport,
} = require("../controllers/adminController");

// Any logged-in user can file a report
router.post("/report",               protect,           createReport);

// Admin-only routes
router.get("/reports",               protect, adminOnly, getReports);
router.get("/users",                 protect, adminOnly, getAllUsers);
router.post("/ban/:userId",          protect, adminOnly, banUser);
router.post("/unban/:userId",        protect, adminOnly, unbanUser);
router.delete("/posts/:postId",      protect, adminOnly, deletePost);
router.patch("/reports/:reportId",   protect, adminOnly, resolveReport);

module.exports = router;
