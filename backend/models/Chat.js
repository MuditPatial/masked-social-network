const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    senderId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message:    { type: String, required: true, maxlength: 2000 },
  },
  { timestamps: true }
);

// Index for fast conversation queries
chatSchema.index({ senderId: 1, receiverId: 1 });

module.exports = mongoose.model("Chat", chatSchema);
