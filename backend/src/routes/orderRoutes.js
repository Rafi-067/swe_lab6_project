const express = require("express");
const { createOrder, getMyOrders, getOrderById } = require("../controllers/orderController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(protect);
router.get("/", getMyOrders);
router.post("/", createOrder);
router.get("/:id", getOrderById);

module.exports = router;
