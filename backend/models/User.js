const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    email:         { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:      { type: String, required: true, minlength: 6, select: false },
    username:      { type: String, required: true, trim: true },
    anonymousName: { type: String, required: true, unique: true },
    role:          { type: String, enum: ["user", "admin"], default: "user" },
    connections:   [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    // pending incoming requests
    requests:      [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    // users THIS user has revealed their real identity to
    revealedTo:    [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    isBanned:      { type: Boolean, default: false },
    banReason:     { type: String, default: "" },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare plain password with hash
userSchema.methods.matchPassword = async function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model("User", userSchema);
