const express = require("express");
const { createReturnRequest, getMyReturns } = require("../controllers/returnController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(protect);
router.get("/", getMyReturns);
router.post("/", createReturnRequest);

module.exports = router;
