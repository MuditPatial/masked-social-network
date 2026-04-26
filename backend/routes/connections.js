const router  = require("express").Router();
const protect = require("../middleware/auth");
const {
  sendRequest, acceptRequest, rejectRequest, getRequests, getConnections,
} = require("../controllers/connectionController");

router.get("/",               protect, getConnections);
router.get("/requests",       protect, getRequests);
router.post("/request/:userId",  protect, sendRequest);
router.post("/accept/:userId",   protect, acceptRequest);
router.post("/reject/:userId",   protect, rejectRequest);

module.exports = router;
