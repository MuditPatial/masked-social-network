const router  = require("express").Router();
const protect = require("../middleware/auth");
const {
  getFeed, createPost, toggleLike, addComment, deletePost,
} = require("../controllers/postController");

router.get("/",               protect, getFeed);
router.post("/",              protect, createPost);
router.post("/:id/like",      protect, toggleLike);
router.post("/:id/comment",   protect, addComment);
router.delete("/:id",         protect, deletePost);

module.exports = router;
