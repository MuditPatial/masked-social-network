const User   = require("../models/User");
const Post   = require("../models/Post");
const Report = require("../models/Report");

// GET /api/admin/reports
exports.getReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ status: "pending" })
      .populate("reportedBy", "anonymousName")
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/ban/:userId
exports.banUser = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.isBanned  = true;
    user.banReason = reason || "Violated community guidelines";
    await user.save();

    res.json({ success: true, message: `${user.anonymousName} has been banned` });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/unban/:userId
exports.unbanUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.isBanned  = false;
    user.banReason = "";
    await user.save();

    res.json({ success: true, message: `${user.anonymousName} has been unbanned` });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/posts/:postId
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    post.isDeleted = true;
    await post.save();

    res.json({ success: true, message: "Post removed by admin" });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/reports/:reportId  — resolve a report
exports.resolveReport = async (req, res, next) => {
  try {
    const { status } = req.body; // "reviewed" | "dismissed"
    const report = await Report.findById(req.params.reportId);
    if (!report) return res.status(404).json({ success: false, message: "Report not found" });

    report.status     = status || "reviewed";
    report.resolvedBy = req.user._id;
    await report.save();

    res.json({ success: true, message: "Report updated" });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select("anonymousName email isBanned banReason role createdAt")
      .sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/report  — regular users can file reports
exports.createReport = async (req, res, next) => {
  try {
    const { targetType, targetId, reason } = req.body;
    if (!targetType || !targetId || !reason) {
      return res.status(400).json({ success: false, message: "All fields required" });
    }

    const report = await Report.create({
      reportedBy: req.user._id,
      targetType,
      targetId,
      reason,
    });

    res.status(201).json({ success: true, report });
  } catch (err) {
    next(err);
  }
};
