const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const { createReview, getMyReviews, getRestaurantReviews, getReviews } = require("../controllers/reviewController");

const router = express.Router();

router.get("/", getReviews);
router.get("/mine", protect, getMyReviews);
router.get("/restaurant/:restaurantId", getRestaurantReviews);
router.post("/", protect, createReview);

module.exports = router;
