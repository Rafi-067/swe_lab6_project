const express = require("express");
const prisma = require("../config/db");

const router = express.Router();

function slugify(value) {
	return String(value || "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)/g, "");
}

router.get("/", async (req, res) => {
	const now = new Date();
	const offers = await prisma.offer.findMany({
		where: {
			isActive: true,
			OR: [{ expiresAt: null }, { expiresAt: { gte: now } }]
		},
		orderBy: { createdAt: "desc" },
		take: 8
	});

	const foodIds = offers.map((offer) => offer.foodItemId).filter(Boolean);
	const restaurantIds = offers.map((offer) => offer.restaurantId).filter(Boolean);

	const [foods, restaurants] = await Promise.all([
		prisma.foodItem.findMany({
			where: {
				id: { in: foodIds },
				isAvailable: true,
				restaurant: { status: "APPROVED" }
			},
			include: { restaurant: true }
		}),
		prisma.restaurant.findMany({
			where: {
				id: { in: restaurantIds },
				status: "APPROVED"
			}
		})
	]);

	const foodMap = new Map(foods.map((food) => [food.id, food]));
	const restaurantMap = new Map(restaurants.map((restaurant) => [restaurant.id, restaurant]));

	const publicOffers = offers
		.map((offer) => {
			const food = offer.foodItemId ? foodMap.get(offer.foodItemId) : null;
			const restaurant = offer.restaurantId ? restaurantMap.get(offer.restaurantId) : food?.restaurant;
			const targetType = food ? "food" : "restaurant";
			const target = food
				? {
						type: "food",
						id: food.id,
						name: food.name,
						imageKey: food.image,
						price: food.price,
						restaurantName: food.restaurant?.name || "",
						restaurantSlug: slugify(food.restaurant?.name)
					}
				: restaurant
					? {
							type: "restaurant",
							id: restaurant.id,
							name: restaurant.name,
							imageKey: restaurant.image,
							restaurantSlug: slugify(restaurant.name)
						}
					: null;

			if (!target) return null;

			return {
				id: offer.id,
				title: offer.title,
				description: offer.description,
				discountPercentage: offer.discountPercentage,
				expiresAt: offer.expiresAt,
				targetType,
				target
			};
		})
		.filter(Boolean);

	return res.json({ offers: publicOffers });
});

module.exports = router;
