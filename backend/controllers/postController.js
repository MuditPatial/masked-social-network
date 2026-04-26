const Post = require("../models/Post");
const User = require("../models/User");

// Helper: format post for response (never expose real identity)
const formatPost = (post, requestingUserId, revealedToMe) => {
  return {
    _id:           post._id,
    content:       post.content,
    anonymousName: post._author ? post._author.anonymousName : "Unknown",
    // Show real username only if author revealed to this viewer
    realUsername:  (post._author && revealedToMe.includes(String(post._author._id)))
                     ? post._author.username
                     : null,
    likesCount:    post.likes.length,
    likedByMe:     post.likes.map(String).includes(String(requestingUserId)),
    comments:      post.comments.map((c) => ({
      _id:           c._id,
      anonymousName: c.anonymousName,
      content:       c.content,
      createdAt:     c.createdAt,
    })),
    createdAt: post.createdAt,
  };
};

// GET /api/posts  — paginated feed
exports.getFeed = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    const posts = await Post.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("userId", "anonymousName username");

    // Map _author helper
    const mapped = posts.map((p) => {
      p._author = p.userId;
      return p;
    });

    // Which authors have revealed to me?
    const revealedToMe = req.user.connections
      .filter((cId) =>
        mapped.some(
          (p) => p._author && String(p._author._id) === String(cId)
        )
      )
      .map(String);

    // More accurate: fetch revealedTo for each author — use a simpler approach
    const authorIds = [...new Set(mapped.map((p) => p._author && String(p._author._id)).filter(Boolean))];
    const authors   = await User.find({ _id: { $in: authorIds } }).select("revealedTo");
    const revealMap = {};
    authors.forEach((a) => { revealMap[String(a._id)] = a.revealedTo.map(String); });

    const formatted = mapped.map((p) => {
      const authorRevealed = p._author ? (revealMap[String(p._author._id)] || []) : [];
      const revealed = authorRevealed.includes(String(req.user._id));
      return {
        _id:           p._id,
        content:       p.content,
        anonymousName: p._author ? p._author.anonymousName : "Unknown",
        realUsername:  revealed ? p._author.username : null,
        likesCount:    p.likes.length,
        likedByMe:     p.likes.map(String).includes(String(req.user._id)),
        comments:      p.comments.map((c) => ({
          _id:           c._id,
          anonymousName: c.anonymousName,
          content:       c.content,
          createdAt:     c.createdAt,
        })),
        isOwner:   String(p.userId._id || p.userId) === String(req.user._id),
        createdAt: p.createdAt,
      };
    });

    res.json({ success: true, posts: formatted, page, limit });
  } catch (err) {
    next(err);
  }
};

// POST /api/posts
exports.createPost = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: "Content is required" });
    }

    const post = await Post.create({ userId: req.user._id, content: content.trim() });

    res.status(201).json({
      success: true,
      post: {
        _id:           post._id,
        content:       post.content,
        anonymousName: req.user.anonymousName,
        likesCount:    0,
        likedByMe:     false,
        comments:      [],
        createdAt:     post.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/posts/:id/like
exports.toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, isDeleted: false });
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    const uid    = req.user._id;
    const liked  = post.likes.map(String).includes(String(uid));
    if (liked) {
      post.likes = post.likes.filter((l) => String(l) !== String(uid));
    } else {
      post.likes.push(uid);
    }
    await post.save();

    res.json({ success: true, likesCount: post.likes.length, likedByMe: !liked });
  } catch (err) {
    next(err);
  }
};

// POST /api/posts/:id/comment
exports.addComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: "Comment content required" });
    }

    const post = await Post.findOne({ _id: req.params.id, isDeleted: false });
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    const comment = {
      userId:        req.user._id,
      anonymousName: req.user.anonymousName,
      content:       content.trim(),
    };
    post.comments.push(comment);
    await post.save();

    const saved = post.comments[post.comments.length - 1];
    res.status(201).json({ success: true, comment: saved });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/posts/:id  (owner only)
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, isDeleted: false });
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    if (String(post.userId) !== String(req.user._id) && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    post.isDeleted = true;
    await post.save();
    res.json({ success: true, message: "Post deleted" });
  } catch (err) {
    next(err);
  }
};
