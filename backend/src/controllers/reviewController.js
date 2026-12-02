const prisma = require("../config/db");

function parsePhotos(value) {
	if (!value) {
		return [];
	}

	try {
		const parsed = JSON.parse(value);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

function serializePhotos(photos) {
	if (!Array.isArray(photos) || photos.length === 0) {
		return null;
	}

	return JSON.stringify(photos);
}

function formatReview(review) {
	return {
		id: review.id,
		type: review.type,
		rating: review.rating,
		comment: review.comment || "",
		photos: parsePhotos(review.photos),
		createdAt: review.createdAt,
		userId: review.userId,
		userName: review.user?.name || "Anonymous",
		restaurantId: review.restaurantId,
		restaurantName: review.restaurant?.name || "",
		foodItemId: review.foodItemId,
		foodItemName: review.foodItem?.name || ""
	};
}

async function hasDeliveredRestaurantOrder(userId, restaurantId) {
	const order = await prisma.order.findFirst({
		where: {
			userId,
			status: "DELIVERED",
			orderItems: {
				some: {
					foodItem: {
						restaurantId
					}
				}
			}
		},
		select: { id: true }
	});

	return Boolean(order);
}

async function hasDeliveredRestaurantOrderById(userId, orderId, restaurantId) {
	const order = await prisma.order.findFirst({
		where: {
			id: orderId,
			userId,
			status: "DELIVERED",
			orderItems: {
				some: {
					foodItem: {
						restaurantId
					}
				}
			}
		},
		select: { id: true }
	});

	return Boolean(order);
}

async function hasDeliveredFoodOrder(userId, foodItemId) {
	const order = await prisma.order.findFirst({
		where: {
			userId,
			status: "DELIVERED",
			orderItems: {
				some: {
					foodItemId
				}
			}
		},
		select: { id: true }
	});

	return Boolean(order);
}

async function hasDeliveredFoodOrderById(userId, orderId, foodItemId) {
	const order = await prisma.order.findFirst({
		where: {
			id: orderId,
			userId,
			status: "DELIVERED",
			orderItems: {
				some: {
					foodItemId
				}
			}
		},
		select: { id: true }
	});

	return Boolean(order);
}

async function createReview(req, res) {
	const { type, orderId, restaurantId, foodItemId, rating, comment = "", photos = [] } = req.body;
	const normalizedType = String(type || "").toUpperCase();
	const normalizedRating = Number(rating);

	if (!["RESTAURANT", "FOOD"].includes(normalizedType)) {
		return res.status(400).json({ message: "type must be RESTAURANT or FOOD" });
	}

	if (!Number.isInteger(normalizedRating) || normalizedRating < 1 || normalizedRating > 5) {
		return res.status(400).json({ message: "rating must be an integer between 1 and 5" });
	}

	if (normalizedType === "RESTAURANT") {
		if (!restaurantId) {
			return res.status(400).json({ message: "restaurantId is required" });
		}

		const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
		if (!restaurant) {
			return res.status(404).json({ message: "Restaurant not found" });
		}

		const isEligible = orderId
			? await hasDeliveredRestaurantOrderById(req.user.id, orderId, restaurantId)
			: await hasDeliveredRestaurantOrder(req.user.id, restaurantId);
		if (!isEligible) {
			return res.status(403).json({ message: "You can only review your own delivered order" });
		}

		const review = await prisma.review.create({
			data: {
				userId: req.user.id,
				restaurantId,
				foodItemId: null,
				type: "RESTAURANT",
				rating: normalizedRating,
				comment: String(comment).trim() || null,
				photos: serializePhotos(photos)
			},
			include: {
				user: { select: { id: true, name: true } },
				restaurant: { select: { id: true, name: true } },
				foodItem: { select: { id: true, name: true } }
			}
		});

		return res.status(201).json({ message: "Restaurant review created", review: formatReview(review) });
	}

	if (!foodItemId) {
		return res.status(400).json({ message: "foodItemId is required" });
	}

	const foodItem = await prisma.foodItem.findUnique({
		where: { id: foodItemId },
		include: { restaurant: true }
	});

	if (!foodItem) {
		return res.status(404).json({ message: "Food item not found" });
	}

	const isEligible = orderId
		? await hasDeliveredFoodOrderById(req.user.id, orderId, foodItemId)
		: await hasDeliveredFoodOrder(req.user.id, foodItemId);
	if (!isEligible) {
		return res.status(403).json({ message: "You can only review your own delivered order" });
	}

	const review = await prisma.review.create({
		data: {
			userId: req.user.id,
			restaurantId: foodItem.restaurantId,
			foodItemId,
			type: "FOOD",
			rating: normalizedRating,
			comment: String(comment).trim() || null,
			photos: serializePhotos(photos)
		},
		include: {
			user: { select: { id: true, name: true } },
			restaurant: { select: { id: true, name: true } },
			foodItem: { select: { id: true, name: true } }
		}
	});

	return res.status(201).json({ message: "Food review created", review: formatReview(review) });
}

async function getRestaurantReviews(req, res) {
	const { restaurantId } = req.params;
	const { type } = req.query;
	const normalizedType = String(type || "ALL").toUpperCase();

	const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
	if (!restaurant) {
		return res.status(404).json({ message: "Restaurant not found" });
	}

	const reviews = await prisma.review.findMany({
		where: {
			restaurantId,
			...(normalizedType === "RESTAURANT" || normalizedType === "FOOD"
				? { type: normalizedType }
				: {})
		},
		include: {
			user: { select: { id: true, name: true } },
			restaurant: { select: { id: true, name: true } },
			foodItem: { select: { id: true, name: true } }
		},
		orderBy: { createdAt: "desc" }
	});

	return res.json({ reviews: reviews.map(formatReview) });
}

async function getReviews(req, res) {
	const { type, restaurantId, foodItemId } = req.query;
	const normalizedType = String(type || "ALL").toUpperCase();

	if (!["ALL", "RESTAURANT", "FOOD"].includes(normalizedType)) {
		return res.status(400).json({ message: "type must be ALL, RESTAURANT or FOOD" });
	}

	const reviews = await prisma.review.findMany({
		where: {
			...(normalizedType === "RESTAURANT" || normalizedType === "FOOD" ? { type: normalizedType } : {}),
			...(restaurantId ? { restaurantId } : {}),
			...(foodItemId ? { foodItemId } : {})
		},
		include: {
			user: { select: { id: true, name: true } },
			restaurant: { select: { id: true, name: true } },
			foodItem: { select: { id: true, name: true } }
		},
		orderBy: { createdAt: "desc" }
	});

	return res.json({ reviews: reviews.map(formatReview) });
}

async function getMyReviews(req, res) {
	const reviews = await prisma.review.findMany({
		where: { userId: req.user.id },
		include: {
			user: { select: { id: true, name: true } },
			restaurant: { select: { id: true, name: true } },
			foodItem: { select: { id: true, name: true } }
		},
		orderBy: { createdAt: "desc" }
	});

	return res.json({ reviews: reviews.map(formatReview) });
}

module.exports = {
	createReview,
	getRestaurantReviews,
	getReviews,
	getMyReviews
};
