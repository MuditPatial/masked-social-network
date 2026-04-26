const router  = require("express").Router();
const protect = require("../middleware/auth");
const {
  getConversationList, getConversation, sendMessage,
} = require("../controllers/chatController");

router.get("/conversations",  protect, getConversationList);
router.get("/:userId",        protect, getConversation);
router.post("/:userId",       protect, sendMessage);

module.exports = router;
