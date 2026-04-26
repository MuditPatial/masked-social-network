const User             = require("../models/User");
const generateToken    = require("../utils/generateToken");
const generateAnonName = require("../utils/generateAnonymousName");

// POST /api/auth/signup
exports.signup = async (req, res, next) => {
  try {
    const { email, password, username } = req.body;
    if (!email || !password || !username) {
      return res.status(400).json({ success: false, message: "All fields required" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    // Generate a unique anonymous name
    let anonymousName;
    let tries = 0;
    do {
      anonymousName = generateAnonName();
      tries++;
    } while ((await User.findOne({ anonymousName })) && tries < 10);

    const user = await User.create({ email, password, username, anonymousName });
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id:            user._id,
        anonymousName: user.anonymousName,
        role:          user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    if (user.isBanned) {
      return res.status(403).json({ success: false, message: `Banned: ${user.banReason}` });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id:            user._id,
        anonymousName: user.anonymousName,
        role:          user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  const user = req.user;
  res.json({
    success: true,
    user: {
      id:            user._id,
      anonymousName: user.anonymousName,
      role:          user.role,
      connections:   user.connections,
      requests:      user.requests,
      revealedTo:    user.revealedTo,
    },
  });
};
