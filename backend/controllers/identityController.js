const User = require("../models/User");

// POST /api/identity/reveal/:userId  — reveal real identity to a connection
exports.revealIdentity = async (req, res, next) => {
  try {
    const targetId = req.params.userId;
    const me       = await User.findById(req.user._id);

    if (!me.connections.map(String).includes(String(targetId))) {
      return res.status(403).json({
        success: false,
        message: "You can only reveal identity to connections",
      });
    }

    if (me.revealedTo.map(String).includes(String(targetId))) {
      return res.status(400).json({ success: false, message: "Already revealed to this user" });
    }

    me.revealedTo.push(targetId);
    await me.save();

    res.json({ success: true, message: "Your real identity has been revealed to this connection" });
  } catch (err) {
    next(err);
  }
};

// POST /api/identity/hide/:userId  — revoke reveal
exports.hideIdentity = async (req, res, next) => {
  try {
    const targetId = req.params.userId;
    const me       = await User.findById(req.user._id);

    me.revealedTo = me.revealedTo.filter((r) => String(r) !== String(targetId));
    await me.save();

    res.json({ success: true, message: "Identity hidden from this connection" });
  } catch (err) {
    next(err);
  }
};

// GET /api/identity/revealed  — list of users I have revealed to
exports.getRevealedList = async (req, res, next) => {
  try {
    const me = await User.findById(req.user._id).populate(
      "revealedTo",
      "anonymousName"
    );
    res.json({ success: true, revealedTo: me.revealedTo });
  } catch (err) {
    next(err);
  }
};
