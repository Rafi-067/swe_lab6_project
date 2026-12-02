require("dotenv/config");

const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const path = require("path");
const seedData = require("../frontend/src/data/homeSeedData.json");

function resolveDatabaseUrl(url) {
	if (!url.startsWith("file:")) {
		return url;
	}

	const sqlitePath = url.slice("file:".length);

	if (!sqlitePath || sqlitePath === ":memory:" || path.isAbsolute(sqlitePath)) {
		return url;
	}

	const absolutePath = path.resolve(__dirname, sqlitePath);
	return `file:${absolutePath}`;
}

const databaseUrl = resolveDatabaseUrl(process.env.DATABASE_URL || "file:./prisma/dev.db");

const adapter = new PrismaBetterSqlite3({
	url: databaseUrl
});

const prisma = new PrismaClient({ adapter });

async function main() {
	await prisma.$transaction([
		prisma.review.deleteMany(),
		prisma.offer.deleteMany(),
		prisma.orderItem.deleteMany(),
		prisma.returnRequest.deleteMany(),
		prisma.order.deleteMany(),
		prisma.rider.deleteMany(),
		prisma.foodItem.deleteMany(),
		prisma.restaurant.deleteMany()
	]);

	const createdRestaurants = [];

	for (const restaurant of seedData.restaurants) {
		const createdRestaurant = await prisma.restaurant.create({
			data: {
				name: restaurant.name,
				image: restaurant.imageKey,
				description: restaurant.description,
				status: "APPROVED",
				rating: restaurant.rating,
				deliveryTime: restaurant.deliveryTime
			}
		});

		createdRestaurants.push(createdRestaurant);
	}

	const restaurantByName = new Map(createdRestaurants.map((restaurant) => [restaurant.name, restaurant]));

	for (const foodItem of seedData.foodItems) {
		const restaurant = restaurantByName.get(foodItem.restaurantName);

		if (!restaurant) {
			throw new Error(`Restaurant not found for food item: ${foodItem.name}`);
		}

		await prisma.foodItem.create({
			data: {
				restaurantId: restaurant.id,
				name: foodItem.name,
				description: foodItem.description,
				price: foodItem.price,
				image: foodItem.imageKey,
				rating: foodItem.rating,
				category: foodItem.category,
				isAvailable: foodItem.isAvailable,
				quantity: 25
			}
		});
	}

	const demoPassword = await bcrypt.hash("demo12345", 10);
	const demoUsers = await Promise.all([
		prisma.user.upsert({
			where: { email: "maya.demo@example.com" },
			update: { name: "Maya Rahman", isBlocked: false },
			create: {
				name: "Maya Rahman",
				email: "maya.demo@example.com",
				password: demoPassword
			}
		}),
		prisma.user.upsert({
			where: { email: "arif.demo@example.com" },
			update: { name: "Arif Hasan", isBlocked: false },
			create: {
				name: "Arif Hasan",
				email: "arif.demo@example.com",
				password: demoPassword
			}
		}),
		prisma.user.upsert({
			where: { email: "nabila.demo@example.com" },
			update: { name: "Nabila Chowdhury", isBlocked: false },
			create: {
				name: "Nabila Chowdhury",
				email: "nabila.demo@example.com",
				password: demoPassword
			}
		})
	]);

	const restaurants = await prisma.restaurant.findMany();
	const foods = await prisma.foodItem.findMany({ include: { restaurant: true } });
	await prisma.rider.createMany({
		data: [
			{ name: "Rahim Uddin", phone: "01710000001", vehicle: "Bike" },
			{ name: "Sadia Akter", phone: "01710000002", vehicle: "Scooter" },
			{ name: "Tanvir Hasan", phone: "01710000003", vehicle: "Cycle" }
		]
	});
	const restaurantByNameForReviews = new Map(restaurants.map((restaurant) => [restaurant.name, restaurant]));
	const foodByName = new Map(foods.map((food) => [food.name, food]));
	const demoOrderFoods = ["Giganto Beef Burger", "French Fries"]
		.map((foodName) => foodByName.get(foodName))
		.filter(Boolean);

	if (demoOrderFoods.length > 0) {
		await prisma.order.create({
			data: {
				userId: demoUsers[0].id,
				totalPrice: demoOrderFoods.reduce((total, food) => total + food.price, 0),
				status: "DELIVERED",
				paymentMethod: "ONLINE_PAYMENT",
				deliveryAddress: "Demo House 12, Dhanmondi, Dhaka",
				orderItems: {
					create: demoOrderFoods.map((food) => ({
						foodItemId: food.id,
						quantity: 1,
						price: food.price
					}))
				}
			}
		});
	}

	const demoReviews = [
		{
			user: demoUsers[0],
			type: "RESTAURANT",
			restaurantName: "Chillox",
			rating: 5,
			comment: "Fast delivery and the burgers arrived hot. The packaging was neat and the fries stayed crispy."
		},
		{
			user: demoUsers[1],
			type: "FOOD",
			foodName: "BBQ Pizza",
			rating: 4,
			comment: "Good smoky sauce and plenty of cheese. I would order it again with extra toppings."
		},
		{
			user: demoUsers[2],
			type: "RESTAURANT",
			restaurantName: "Pizza Forever",
			rating: 5,
			comment: "Reliable pizza night option. The crust was crisp, delivery was on time, and the menu feels easy to browse."
		},
		{
			user: demoUsers[0],
			type: "RESTAURANT",
			restaurantName: "Pizza Tong",
			rating: 4,
			comment: "Simple, quick, and affordable. This sample review helps show how the restaurant review cards look before menu items are added."
		},
		{
			user: demoUsers[1],
			type: "RESTAURANT",
			restaurantName: "Pizza Tong",
			rating: 5,
			comment: "Nice experience overall. The rating summary and review list look clear for a new restaurant profile."
		},
		{
			user: demoUsers[2],
			type: "RESTAURANT",
			restaurantName: "Tehari Ghor",
			rating: 5,
			comment: "The rice was fragrant and the portion size felt generous. Perfect dinner option."
		},
		{
			user: demoUsers[0],
			type: "FOOD",
			foodName: "Mutton Kacchi",
			rating: 5,
			comment: "Tender meat, balanced spice, and the aroma was excellent. This one stands out."
		},
		{
			user: demoUsers[1],
			type: "FOOD",
			foodName: "Crispy Chicken Burger",
			rating: 4,
			comment: "Crunchy chicken with a nice sauce. A little more slaw would make it perfect."
		}
	];

	for (const review of demoReviews) {
		const food = review.foodName ? foodByName.get(review.foodName) : null;
		const restaurant = food?.restaurant || restaurantByNameForReviews.get(review.restaurantName);

		if (!restaurant) {
			continue;
		}

		await prisma.review.create({
			data: {
				userId: review.user.id,
				restaurantId: restaurant.id,
				foodItemId: food?.id || null,
				type: review.type,
				rating: review.rating,
				comment: review.comment
			}
		});
	}
}

main()
	.then(async () => {
		await prisma.$disconnect();
		console.log("Seed completed successfully.");
	})
	.catch(async (error) => {
		console.error("Seed failed:", error);
		await prisma.$disconnect();
		process.exit(1);
	});
