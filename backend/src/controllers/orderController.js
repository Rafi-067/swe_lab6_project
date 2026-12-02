const prisma = require("../config/db");

function normalizeOrderItems(items) {
	const itemMap = new Map();

	for (const item of items) {
		const foodItemId = item?.foodItemId;
		const quantity = Number(item?.quantity);

		if (!foodItemId || !Number.isInteger(quantity) || quantity <= 0) {
			return null;
		}

		itemMap.set(foodItemId, (itemMap.get(foodItemId) || 0) + quantity);
	}

	return Array.from(itemMap, ([foodItemId, quantity]) => ({ foodItemId, quantity }));
}

function getStockError(food, requestedQuantity) {
	if (!food || !food.isAvailable) {
		return `${food?.name || "One item"} is not available`;
	}

	if (food.quantity < requestedQuantity) {
		return `${food.name} has only ${food.quantity} left in stock`;
	}

	return "";
}

async function getActiveOfferDiscounts(foodIds, restaurantIds) {
	const now = new Date();
	const offers = await prisma.offer.findMany({
		where: {
			isActive: true,
			AND: [
				{ OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
				{
					OR: [
						{ foodItemId: { in: foodIds } },
						{ restaurantId: { in: restaurantIds } }
					]
				}
			]
		}
	});
	const discounts = new Map();

	offers.forEach((offer) => {
		if (offer.foodItemId) {
			const current = discounts.get(`food:${offer.foodItemId}`) || 0;
			discounts.set(`food:${offer.foodItemId}`, Math.max(current, Number(offer.discountPercentage || 0)));
		}

		if (offer.restaurantId) {
			const current = discounts.get(`restaurant:${offer.restaurantId}`) || 0;
			discounts.set(`restaurant:${offer.restaurantId}`, Math.max(current, Number(offer.discountPercentage || 0)));
		}
	});

	return discounts;
}

function getDiscountedPrice(food, discounts) {
	const foodDiscount = discounts.get(`food:${food.id}`) || 0;
	const restaurantDiscount = discounts.get(`restaurant:${food.restaurantId}`) || 0;
	const discountPercentage = Math.max(foodDiscount, restaurantDiscount);
	const price = Number(food.price || 0);

	if (discountPercentage <= 0) {
		return price;
	}

	return Number((price * (1 - discountPercentage / 100)).toFixed(2));
}

async function createOrder(req, res) {
	const { items, deliveryAddress, paymentMethod = "ONLINE_PAYMENT" } = req.body;

	if (!items || !Array.isArray(items) || items.length === 0) {
		return res.status(400).json({ message: "Order items are required" });
	}

	if (!deliveryAddress) {
		return res.status(400).json({ message: "Delivery address is required" });
	}

	const requestedItems = normalizeOrderItems(items);
	if (!requestedItems) {
		return res.status(400).json({ message: "Order item quantities must be positive whole numbers" });
	}

	const foodIds = requestedItems.map((item) => item.foodItemId);
	const foods = await prisma.foodItem.findMany({
		where: { id: { in: foodIds } }
	});

	if (foods.length !== foodIds.length) {
		return res.status(400).json({ message: "Some food items are invalid" });
	}

	const foodMap = new Map(foods.map((food) => [food.id, food]));
	const restaurantIds = [...new Set(foods.map((food) => food.restaurantId).filter(Boolean))];
	const offerDiscounts = await getActiveOfferDiscounts(foodIds, restaurantIds);

	const normalizedItems = requestedItems.map((item) => {
		const food = foodMap.get(item.foodItemId);
		const stockError = getStockError(food, item.quantity);

		if (stockError) {
			return { error: stockError };
		}

		return {
			foodItemId: item.foodItemId,
			quantity: item.quantity,
			price: getDiscountedPrice(food, offerDiscounts)
		};
	});

	const stockError = normalizedItems.find((item) => item.error)?.error;
	if (stockError) {
		return res.status(409).json({ message: stockError });
	}

	const totalPrice = normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

	let createdOrder;

	try {
		createdOrder = await prisma.$transaction(async (tx) => {
			for (const item of normalizedItems) {
				const updateResult = await tx.foodItem.updateMany({
					where: {
						id: item.foodItemId,
						isAvailable: true,
						quantity: { gte: item.quantity }
					},
					data: {
						quantity: { decrement: item.quantity }
					}
				});

				if (updateResult.count !== 1) {
					const latestFood = await tx.foodItem.findUnique({ where: { id: item.foodItemId } });
					throw Object.assign(
						new Error(getStockError(latestFood, item.quantity) || "Not enough stock for one or more items"),
						{ statusCode: 409 }
					);
				}
			}

			return tx.order.create({
				data: {
					userId: req.user.id,
					totalPrice,
					status: "PENDING",
					deliveryAddress,
					paymentMethod,
					orderItems: {
						create: normalizedItems
					}
				},
				include: {
					rider: true,
					orderItems: {
						include: {
							foodItem: {
								include: {
									restaurant: true
								}
							}
						}
					}
				}
			});
		});
	} catch (error) {
		if (error.statusCode) {
			return res.status(error.statusCode).json({ message: error.message });
		}
		throw error;
	}

	return res.status(201).json({
		message: "Order placed successfully",
		order: createdOrder
	});
}

async function getMyOrders(req, res) {
	const orders = await prisma.order.findMany({
		where: { userId: req.user.id },
		include: {
			user: {
				select: {
					id: true,
					name: true,
					email: true
				}
			},
			rider: true,
			orderItems: {
				include: {
					foodItem: {
						include: {
							restaurant: true
						}
					}
				}
			}
		},
		orderBy: {
			createdAt: "desc"
		}
	});

	return res.json({ orders });
}

async function getOrderById(req, res) {
	const order = await prisma.order.findUnique({
		where: { id: req.params.id },
		include: {
			rider: true,
			orderItems: {
				include: {
					foodItem: {
						include: {
							restaurant: true
						}
					}
				}
			},
			user: {
				select: {
					id: true,
					email: true,
					name: true
				}
			}
		}
	});

	if (!order) {
		return res.status(404).json({ message: "Order not found" });
	}

	if (order.userId !== req.user.id) {
		return res.status(403).json({ message: "Not authorized to view this order" });
	}

	return res.json({ order });
}

module.exports = {
	createOrder,
	getMyOrders,
	getOrderById
};
