const express = require("express");
const router = express.Router();
const { ensureAuth } = require("../middlewares/auth");
const chatController = require("../controllers/roomController");

router.post("/", ensureAuth, chatController.createRoom);
router.get("/:id", ensureAuth, chatController.getRoom);

module.exports = router;
