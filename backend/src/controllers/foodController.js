const prisma = require("../config/db");

function slugify(value) {
	return value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)/g, "");
}

function formatFoodItem(foodItem) {
	return {
		id: foodItem.id,
		name: foodItem.name,
		description: foodItem.description,
		price: foodItem.price,
		imageKey: foodItem.image,
		rating: foodItem.rating,
		category: foodItem.category,
		isAvailable: foodItem.isAvailable,
		quantity: foodItem.quantity,
		restaurant: foodItem.restaurant
			? {
					id: foodItem.restaurant.id,
					name: foodItem.restaurant.name,
					slug: slugify(foodItem.restaurant.name),
					imageKey: foodItem.restaurant.image,
					rating: foodItem.restaurant.rating,
					deliveryTime: foodItem.restaurant.deliveryTime,
					description: foodItem.restaurant.description
				}
			: null
	};
}

async function getFoods(req, res) {
	const { search, restaurantId } = req.query;

	const foods = await prisma.foodItem.findMany({
		where: {
			isAvailable: true,
			...(restaurantId ? { restaurantId } : {}),
			restaurant: { status: "APPROVED" },
			...(search
				? {
						OR: [
							{ name: { contains: search } },
							{ description: { contains: search } },
							{ category: { contains: search } },
							{ restaurant: { name: { contains: search } } }
						]
					}
				: {})
		},
		include: {
			restaurant: true
		}
	});

	return res.json({ foods: foods.map(formatFoodItem) });
}

async function getFoodById(req, res) {
	const food = await prisma.foodItem.findUnique({
		where: { id: req.params.id },
		include: {
			restaurant: true
		}
	});

	if (!food) {
		return res.status(404).json({ message: "Food item not found" });
	}

	return res.json({ food: formatFoodItem(food) });
}

module.exports = {
	getFoods,
	getFoodById
};
