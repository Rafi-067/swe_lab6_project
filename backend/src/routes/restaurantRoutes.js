const express = require("express");
const {
	getRestaurants,
	getRestaurantById,
	getRestaurantBySlug,
	getRestaurantFoods
} = require("../controllers/restaurantController");

const router = express.Router();

router.get("/", getRestaurants);
router.get("/slug/:slug", getRestaurantBySlug);
router.get("/:id", getRestaurantById);
router.get("/:id/foods", getRestaurantFoods);

module.exports = router;
