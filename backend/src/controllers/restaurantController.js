const prisma = require("../config/db");

function slugify(value) {
	return value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)/g, "");
}

function formatRestaurant(restaurant) {
	return {
		id: restaurant.id,
		name: restaurant.name,
		slug: slugify(restaurant.name),
		imageKey: restaurant.image,
		description: restaurant.description,
		rating: restaurant.rating,
		deliveryTime: restaurant.deliveryTime
	};
}

async function getRestaurants(req, res) {
	const restaurants = await prisma.restaurant.findMany({ where: { status: "APPROVED" } });
	return res.json({ restaurants: restaurants.map(formatRestaurant) });
}

async function getRestaurantById(req, res) {
	const restaurant = await prisma.restaurant.findFirst({ where: { id: req.params.id, status: "APPROVED" } });

	if (!restaurant) {
		return res.status(404).json({ message: "Restaurant not found" });
	}

	return res.json({ restaurant: formatRestaurant(restaurant) });
}

async function getRestaurantBySlug(req, res) {
	const restaurants = await prisma.restaurant.findMany({ where: { status: "APPROVED" } });
	const restaurant = restaurants.find((item) => slugify(item.name) === req.params.slug);

	if (!restaurant) {
		return res.status(404).json({ message: "Restaurant not found" });
	}

	return res.json({ restaurant: formatRestaurant(restaurant) });
}

async function getRestaurantFoods(req, res) {
	const restaurantId = req.params.id;

	const restaurant = await prisma.restaurant.findUnique({
		where: { id: restaurantId },
		include: {
			foodItems: {
				where: { isAvailable: true }
			}
		}
	});

	if (!restaurant || restaurant.status !== "APPROVED") {
		return res.status(404).json({ message: "Restaurant not found" });
	}

	return res.json({
		restaurant: formatRestaurant(restaurant),
		foods: restaurant.foodItems.map((food) => ({
			id: food.id,
			name: food.name,
			description: food.description,
			price: food.price,
			imageKey: food.image,
			rating: food.rating,
			category: food.category,
			isAvailable: food.isAvailable,
			quantity: food.quantity,
			restaurant: formatRestaurant(restaurant)
		}))
	});
}

module.exports = {
	getRestaurants,
	getRestaurantById,
	getRestaurantBySlug,
	getRestaurantFoods
};
