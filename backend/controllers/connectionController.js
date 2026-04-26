const User = require("../models/User");

// POST /api/connections/request/:userId
exports.sendRequest = async (req, res, next) => {
  try {
    const targetId = req.params.userId;
    const me       = req.user;

    if (String(targetId) === String(me._id)) {
      return res.status(400).json({ success: false, message: "Cannot connect with yourself" });
    }

    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ success: false, message: "User not found" });

    if (me.connections.map(String).includes(String(targetId))) {
      return res.status(400).json({ success: false, message: "Already connected" });
    }
    if (target.requests.map(String).includes(String(me._id))) {
      return res.status(400).json({ success: false, message: "Request already sent" });
    }

    target.requests.push(me._id);
    await target.save();

    res.json({ success: true, message: "Connection request sent" });
  } catch (err) {
    next(err);
  }
};

// POST /api/connections/accept/:userId
exports.acceptRequest = async (req, res, next) => {
  try {
    const requesterId = req.params.userId;
    const me          = await User.findById(req.user._id);

    if (!me.requests.map(String).includes(String(requesterId))) {
      return res.status(400).json({ success: false, message: "No request from this user" });
    }

    const requester = await User.findById(requesterId);
    if (!requester) return res.status(404).json({ success: false, message: "User not found" });

    // Add each other as connections
    me.connections.push(requesterId);
    requester.connections.push(me._id);

    // Remove from requests
    me.requests = me.requests.filter((r) => String(r) !== String(requesterId));

    await me.save();
    await requester.save();

    res.json({ success: true, message: "Connection accepted. Chat is now unlocked!" });
  } catch (err) {
    next(err);
  }
};

// POST /api/connections/reject/:userId
exports.rejectRequest = async (req, res, next) => {
  try {
    const requesterId = req.params.userId;
    const me          = await User.findById(req.user._id);

    me.requests = me.requests.filter((r) => String(r) !== String(requesterId));
    await me.save();

    res.json({ success: true, message: "Request rejected" });
  } catch (err) {
    next(err);
  }
};

// GET /api/connections/requests  — incoming pending requests
exports.getRequests = async (req, res, next) => {
  try {
    const me = await User.findById(req.user._id).populate(
      "requests",
      "anonymousName createdAt"
    );
    res.json({ success: true, requests: me.requests });
  } catch (err) {
    next(err);
  }
};

// GET /api/connections  — list of connected users
exports.getConnections = async (req, res, next) => {
  try {
    const me = await User.findById(req.user._id).populate(
      "connections",
      "anonymousName createdAt"
    );

    // For each connection, determine if they have revealed to me
    const myId = String(req.user._id);
    const connectionsWithReveal = await Promise.all(
      me.connections.map(async (conn) => {
        const full = await User.findById(conn._id).select("revealedTo username anonymousName");
        const hasRevealed = full.revealedTo.map(String).includes(myId);
        return {
          _id:          conn._id,
          anonymousName: conn.anonymousName,
          realUsername:  hasRevealed ? full.username : null,
        };
      })
    );

    res.json({ success: true, connections: connectionsWithReveal });
  } catch (err) {
    next(err);
  }
};
