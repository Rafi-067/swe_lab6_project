/**
 * Client-side "AI" recommendation engine.
 *
 * Signals used for scoring:
 *   1. Previous orders  → stored in localStorage per user
 *   2. Favorite foods   → from FavoritesContext (passed in)
 *   3. Most viewed items → stored in localStorage per user
 *
 * Each food item receives a composite score based on:
 *   - Category affinity   (do they order / fav / view this category?)
 *   - Restaurant affinity  (same restaurant preference)
 *   - Rating boost         (higher rated = better)
 *   - Recency decay        (recent signals weigh more)
 *   - Diversity penalty    (avoid showing the same item they already bought)
 */

const STORAGE_KEYS = {
	ORDER_HISTORY: "orderHistory",
	VIEW_HISTORY: "viewHistory"
};

// ─── Local-storage helpers ───────────────────────────────────────────

function getUserStorageKey(baseKey, userId) {
	const scopedUserId = userId ? encodeURIComponent(userId) : "anonymous";
	return `${baseKey}:${scopedUserId}`;
}

function loadJSON(key, userId) {
	try {
		return JSON.parse(localStorage.getItem(getUserStorageKey(key, userId))) || [];
	} catch {
		return [];
	}
}

function saveJSON(key, data, userId) {
	try {
		localStorage.setItem(getUserStorageKey(key, userId), JSON.stringify(data));
	} catch {
		/* quota exceeded — silently fail */
	}
}

// ─── Public: record signals ──────────────────────────────────────────

/**
 * Call when the user views a food detail page.
 */
export function recordView(foodId, category, restaurantName, userId) {
	const views = loadJSON(STORAGE_KEYS.VIEW_HISTORY, userId);
	views.push({ foodId, category, restaurantName, ts: Date.now() });
	// Keep only last 100 entries
	saveJSON(STORAGE_KEYS.VIEW_HISTORY, views.slice(-100), userId);
}

/**
 * Call after a successful checkout to persist ordered items.
 */
export function recordOrder(items, userId) {
	const history = loadJSON(STORAGE_KEYS.ORDER_HISTORY, userId);
	const newEntries = items.map((item) => ({
		foodId: item.id,
		name: item.name,
		category: item.category,
		restaurantName: item.restaurantName,
		price: item.price,
		ts: Date.now()
	}));
	history.push(...newEntries);
	saveJSON(STORAGE_KEYS.ORDER_HISTORY, history.slice(-200), userId);
}

// ─── Internal: build affinity maps ──────────────────────────────────

function buildAffinityMap(entries, field, decayMs = 7 * 24 * 3600 * 1000) {
	const now = Date.now();
	const map = {};

	for (const entry of entries) {
		const key = entry[field];
		if (!key) continue;

		// Recency weight: 1.0 for very recent, decays to 0.2 for older entries
		const age = now - (entry.ts || 0);
		const recency = Math.max(0.2, 1 - age / decayMs);

		map[key] = (map[key] || 0) + recency;
	}

	return map;
}

// ─── Public: generate recommendations ───────────────────────────────

/**
 * @param {Array} allFoods  – the full food catalogue
 * @param {Array} favoriteFoods – from FavoritesContext
 * @param {number} limit – how many to return (default 8)
 * @returns {Array<{ food, score, reasons }>}
 */
export function getRecommendations(allFoods, favoriteFoods = [], limit = 8, userId) {
	const orders = loadJSON(STORAGE_KEYS.ORDER_HISTORY, userId);
	const views = loadJSON(STORAGE_KEYS.VIEW_HISTORY, userId);

	// If there are zero signals, return top-rated as cold-start
	const hasSignals = orders.length > 0 || favoriteFoods.length > 0 || views.length > 0;

	if (!hasSignals) {
		return allFoods
			.filter((f) => f.isAvailable)
			.sort((a, b) => b.rating - a.rating)
			.slice(0, limit)
			.map((food) => ({
				food,
				score: food.rating,
				reasons: ["Top rated"]
			}));
	}

	// Build affinity maps
	const orderCatAffinity = buildAffinityMap(orders, "category");
	const orderRestAffinity = buildAffinityMap(orders, "restaurantName");
	const viewCatAffinity = buildAffinityMap(views, "category");
	const viewRestAffinity = buildAffinityMap(views, "restaurantName");

	// Favorite categories & restaurants
	const favCategories = {};
	const favRestaurants = {};
	for (const fav of favoriteFoods) {
		if (fav.category) favCategories[fav.category] = (favCategories[fav.category] || 0) + 1.5;
		if (fav.restaurantName) favRestaurants[fav.restaurantName] = (favRestaurants[fav.restaurantName] || 0) + 1.5;
	}

	// IDs the user already ordered (for diversity penalty)
	const orderedIds = new Set(orders.map((o) => o.foodId));
	const favIds = new Set(favoriteFoods.map((f) => f.id));

	// Score each food item
	const scored = allFoods
		.filter((f) => f.isAvailable)
		.map((food) => {
			let score = 0;
			const reasons = [];

			// 1. Category affinity from orders (weight: 3)
			const orderCatScore = orderCatAffinity[food.category] || 0;
			if (orderCatScore > 0) {
				score += orderCatScore * 3;
				reasons.push("Based on your orders");
			}

			// 2. Category affinity from views (weight: 1.5)
			const viewCatScore = viewCatAffinity[food.category] || 0;
			if (viewCatScore > 0) {
				score += viewCatScore * 1.5;
				if (!reasons.includes("Based on your orders")) {
					reasons.push("Frequently browsed");
				}
			}

			// 3. Favorite category match (weight: 2.5)
			const favCatScore = favCategories[food.category] || 0;
			if (favCatScore > 0) {
				score += favCatScore * 2.5;
				reasons.push("Matches your favorites");
			}

			// 4. Restaurant affinity from orders (weight: 2)
			const orderRestScore = orderRestAffinity[food.restaurantName] || 0;
			if (orderRestScore > 0) {
				score += orderRestScore * 2;
			}

			// 5. Restaurant affinity from views (weight: 1)
			const viewRestScore = viewRestAffinity[food.restaurantName] || 0;
			if (viewRestScore > 0) {
				score += viewRestScore;
			}

			// 6. Favorite restaurant match (weight: 2)
			const favRestScore = favRestaurants[food.restaurantName] || 0;
			if (favRestScore > 0) {
				score += favRestScore * 2;
			}

			// 7. Rating boost (weight: 0.5 per star)
			score += (food.rating || 0) * 0.5;
			if (food.rating >= 4.8) {
				reasons.push("Highly rated");
			}

			// 8. Diversity: slight penalty if user already ordered this exact item
			//    (we still show it but prefer new discoveries)
			if (orderedIds.has(food.id)) {
				score *= 0.6;
				reasons.push("Ordered before");
			}

			// 9. Bonus for favorited items
			if (favIds.has(food.id)) {
				score += 2;
				if (!reasons.includes("Matches your favorites")) {
					reasons.push("In your favorites");
				}
			}

			// Ensure at least one reason
			if (reasons.length === 0) {
				reasons.push("You might like this");
			}

			return { food, score, reasons: [...new Set(reasons)] };
		});

	// Sort by score descending, take top N
	scored.sort((a, b) => b.score - a.score);

	return scored.slice(0, limit);
}

// ─── Public: get user profile summary ───────────────────────────────

export function getUserProfile(userId) {
	const orders = loadJSON(STORAGE_KEYS.ORDER_HISTORY, userId);
	const views = loadJSON(STORAGE_KEYS.VIEW_HISTORY, userId);

	const topCategories = Object.entries(buildAffinityMap(orders, "category"))
		.sort(([, a], [, b]) => b - a)
		.slice(0, 3)
		.map(([cat]) => cat);

	const topRestaurants = Object.entries(buildAffinityMap(orders, "restaurantName"))
		.sort(([, a], [, b]) => b - a)
		.slice(0, 3)
		.map(([rest]) => rest);

	return {
		totalOrders: orders.length,
		totalViews: views.length,
		topCategories,
		topRestaurants,
		hasHistory: orders.length > 0 || views.length > 0
	};
}
