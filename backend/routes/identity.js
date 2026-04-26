const router  = require("express").Router();
const protect = require("../middleware/auth");
const {
  revealIdentity, hideIdentity, getRevealedList,
} = require("../controllers/identityController");

router.get("/revealed",        protect, getRevealedList);
router.post("/reveal/:userId", protect, revealIdentity);
router.post("/hide/:userId",   protect, hideIdentity);

module.exports = router;
