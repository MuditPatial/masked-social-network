const Chat = require("../models/Chat");
const User = require("../models/User");

const isConnected = (user, otherId) =>
  user.connections.map(String).includes(String(otherId));

// GET /api/chat/:userId  — fetch conversation
exports.getConversation = async (req, res, next) => {
  try {
    const otherId = req.params.userId;
    const me      = req.user;

    if (!isConnected(me, otherId)) {
      return res.status(403).json({ success: false, message: "You must be connected to chat" });
    }

    const messages = await Chat.find({
      $or: [
        { senderId: me._id,  receiverId: otherId },
        { senderId: otherId, receiverId: me._id  },
      ],
    }).sort({ createdAt: 1 });

    res.json({ success: true, messages });
  } catch (err) {
    next(err);
  }
};

// POST /api/chat/:userId  — send message
exports.sendMessage = async (req, res, next) => {
  try {
    const otherId = req.params.userId;
    const me      = req.user;
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: "Message cannot be empty" });
    }

    if (!isConnected(me, otherId)) {
      return res.status(403).json({ success: false, message: "You must be connected to chat" });
    }

    const other = await User.findById(otherId);
    if (!other) return res.status(404).json({ success: false, message: "User not found" });

    const chat = await Chat.create({
      senderId:   me._id,
      receiverId: otherId,
      message:    message.trim(),
    });

    res.status(201).json({ success: true, message: chat });
  } catch (err) {
    next(err);
  }
};

// GET /api/chat/conversations  — list of users I have chatted with
exports.getConversationList = async (req, res, next) => {
  try {
    const me = req.user;

    const chats = await Chat.find({
      $or: [{ senderId: me._id }, { receiverId: me._id }],
    }).sort({ createdAt: -1 });

    // Unique partner IDs
    const partnerIds = [...new Set(
      chats.map((c) =>
        String(c.senderId) === String(me._id)
          ? String(c.receiverId)
          : String(c.senderId)
      )
    )];

    const partners = await User.find({ _id: { $in: partnerIds } }).select(
      "anonymousName username revealedTo"
    );

    const list = partners.map((p) => {
      const hasRevealed = p.revealedTo.map(String).includes(String(me._id));
      return {
        _id:          p._id,
        anonymousName: p.anonymousName,
        realUsername:  hasRevealed ? p.username : null,
      };
    });

    res.json({ success: true, conversations: list });
  } catch (err) {
    next(err);
  }
};
