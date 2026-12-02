const assert = require("node:assert/strict");
const { afterEach, beforeEach, describe, it } = require("node:test");
const request = require("supertest");

const foodFixture = {
	id: "food-1",
	name: "Margherita Pizza",
	description: "Classic tomato and cheese",
	price: 12.5,
	image: "pizza.jpg",
	rating: 4.7,
	category: "Pizza",
	isAvailable: true,
	quantity: 10,
	restaurantId: "restaurant-1",
	restaurant: {
		id: "restaurant-1",
		name: "Pizza Forever",
		image: "restaurant.jpg",
		rating: 4.5,
		deliveryTime: "30 min",
		description: "Fresh pizzas"
	}
};

let findManyQuery;

const prismaMock = {
	foodItem: {
		async findMany(query) {
			findManyQuery = query;
			return [foodFixture];
		},
		async findUnique({ where }) {
			if (where.id === "no-restaurant") {
				return { ...foodFixture, restaurant: null };
			}
			return where.id === "missing" ? null : foodFixture;
		}
	}
};

const databaseModule = require.resolve("../src/config/db");
require.cache[databaseModule] = {
	id: databaseModule,
	filename: databaseModule,
	loaded: true,
	exports: prismaMock
};

const originalFrontendUrl = process.env.FRONTEND_URL;
process.env.FRONTEND_URL = "https://preview.example,";
const app = require("../src/app");
if (originalFrontendUrl === undefined) {
	delete process.env.FRONTEND_URL;
} else {
	process.env.FRONTEND_URL = originalFrontendUrl;
}
const originalNodeEnv = process.env.NODE_ENV;

describe("food delivery API integration", () => {
	beforeEach(() => {
		findManyQuery = undefined;
	});

	afterEach(() => {
		if (originalNodeEnv === undefined) {
			delete process.env.NODE_ENV;
		} else {
			process.env.NODE_ENV = originalNodeEnv;
		}
	});

	it("serves the health endpoint", async () => {
		const response = await request(app).get("/api/health").expect(200);

		assert.deepEqual(response.body, { status: "ok" });
	});

	it("lists foods, applies query filters, and formats the restaurant", async () => {
		const response = await request(app)
			.get("/api/foods?search=pizza&restaurantId=restaurant-1")
			.expect(200);

		assert.equal(findManyQuery.where.isAvailable, true);
		assert.equal(findManyQuery.where.restaurantId, "restaurant-1");
		assert.deepEqual(findManyQuery.where.OR, [
			{ name: { contains: "pizza" } },
			{ description: { contains: "pizza" } },
			{ category: { contains: "pizza" } },
			{ restaurant: { name: { contains: "pizza" } } }
		]);
		assert.equal(response.body.foods[0].restaurant.slug, "pizza-forever");
		assert.equal(response.body.foods[0].imageKey, "pizza.jpg");
	});

	it("lists foods without adding search filters when search is absent", async () => {
		await request(app).get("/api/foods").expect(200);

		assert.equal(findManyQuery.where.isAvailable, true);
		assert.equal(Object.hasOwn(findManyQuery.where, "OR"), false);
		assert.equal(findManyQuery.where.restaurantId, undefined);
	});

	it("returns a formatted food item by id", async () => {
		const response = await request(app).get("/api/foods/food-1").expect(200);

		assert.equal(response.body.food.id, "food-1");
		assert.equal(response.body.food.restaurant.slug, "pizza-forever");
	});

	it("returns a food item without restaurant details when it has no restaurant", async () => {
		const response = await request(app).get("/api/foods/no-restaurant").expect(200);

		assert.equal(response.body.food.restaurant, null);
	});

	it("returns 404 when a food item does not exist", async () => {
		const response = await request(app).get("/api/foods/missing").expect(404);

		assert.deepEqual(response.body, { message: "Food item not found" });
	});

	it("returns the API not-found response for unknown paths", async () => {
		const response = await request(app).get("/api/unknown").expect(404);

		assert.match(response.body.message, /Not Found - \/api\/unknown/);
	});

	it("allows configured and local development origins", async () => {
		const configuredOrigin = await request(app)
			.get("/api/health")
			.set("Origin", "https://preview.example")
			.expect(200);
		const localOrigin = await request(app)
			.get("/api/health")
			.set("Origin", "http://localhost:3000")
			.expect(200);

		assert.equal(configuredOrigin.headers["access-control-allow-origin"], "https://preview.example");
		assert.equal(localOrigin.headers["access-control-allow-origin"], "http://localhost:3000");
	});

	it("uses built-in origins when the configured frontend URL is empty", async () => {
		const appModule = require.resolve("../src/app");
		const previousFrontendUrl = process.env.FRONTEND_URL;
		delete require.cache[appModule];
		process.env.FRONTEND_URL = "";

		let appWithDefaultOrigins;
		try {
			appWithDefaultOrigins = require(appModule);
		} finally {
			if (previousFrontendUrl === undefined) {
				delete process.env.FRONTEND_URL;
			} else {
				process.env.FRONTEND_URL = previousFrontendUrl;
			}
		}

		const defaultOrigin = await request(appWithDefaultOrigins)
			.get("/api/health")
			.set("Origin", "http://127.0.0.1:5173")
			.expect(200);
		const unconfiguredOrigin = await request(appWithDefaultOrigins)
			.get("/api/health")
			.set("Origin", "https://preview.example")
			.expect(500);

		assert.equal(defaultOrigin.headers["access-control-allow-origin"], "http://127.0.0.1:5173");
		assert.equal(unconfiguredOrigin.body.message, "Origin not allowed by CORS");
	});

	it("rejects remote origins", async () => {
		const response = await request(app)
			.get("/api/health")
			.set("Origin", "https://not-allowed.example")
			.expect(500);

		assert.equal(response.headers["access-control-allow-origin"], undefined);
		assert.equal(response.body.message, "Origin not allowed by CORS");
	});

	it("rejects malformed origins", async () => {
		const response = await request(app)
			.get("/api/health")
			.set("Origin", "null")
			.expect(500);

		assert.equal(response.body.message, "Origin not allowed by CORS");
	});

	it("omits stack details from API errors in production", async () => {
		process.env.NODE_ENV = "production";

		const response = await request(app).get("/api/unknown").expect(404);

		assert.deepEqual(response.body, { message: "Not Found - /api/unknown" });
	});
});
