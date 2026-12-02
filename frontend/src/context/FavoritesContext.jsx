import { useEffect, useMemo, useState, useCallback } from "react";
import FavoritesContext from "./favoritesContextInstance";
import { useAuth } from "./useAuth";

const STORAGE_KEY_FOODS = "favoriteFoods";
const STORAGE_KEY_RESTAURANTS = "favoriteRestaurants";

function getUserStorageKey(baseKey, user) {
	const userId = user?.id ? encodeURIComponent(user.id) : "anonymous";
	return `${baseKey}:${userId}`;
}

function loadFromStorage(key) {
	try {
		const data = localStorage.getItem(key);
		return data ? JSON.parse(data) : [];
	} catch {
		return [];
	}
}

function saveToStorage(key, data) {
	try {
		localStorage.setItem(key, JSON.stringify(data));
	} catch {
		// localStorage full or unavailable — silently fail
	}
}

export function FavoritesProvider({ children }) {
	const { user } = useAuth();
	const foodsStorageKey = useMemo(() => getUserStorageKey(STORAGE_KEY_FOODS, user), [user]);
	const restaurantsStorageKey = useMemo(() => getUserStorageKey(STORAGE_KEY_RESTAURANTS, user), [user]);
	const [favoriteFoods, setFavoriteFoods] = useState([]);
	const [favoriteRestaurants, setFavoriteRestaurants] = useState([]);
	const [hydratedKey, setHydratedKey] = useState("");

	useEffect(() => {
		queueMicrotask(() => {
			setFavoriteFoods(loadFromStorage(foodsStorageKey));
			setFavoriteRestaurants(loadFromStorage(restaurantsStorageKey));
			setHydratedKey(foodsStorageKey);
		});
	}, [foodsStorageKey, restaurantsStorageKey]);

	// Persist on every change after the current user's data is loaded.
	useEffect(() => {
		if (hydratedKey !== foodsStorageKey) return;
		saveToStorage(foodsStorageKey, favoriteFoods);
	}, [favoriteFoods, foodsStorageKey, hydratedKey]);

	useEffect(() => {
		if (hydratedKey !== foodsStorageKey) return;
		saveToStorage(restaurantsStorageKey, favoriteRestaurants);
	}, [favoriteRestaurants, restaurantsStorageKey, foodsStorageKey, hydratedKey]);

	const toggleFavoriteFood = useCallback((food) => {
		setFavoriteFoods((prev) => {
			const exists = prev.some((f) => f.id === food.id);
			if (exists) {
				return prev.filter((f) => f.id !== food.id);
			}
			// Store essential food data for quick reorder
			return [
				...prev,
				{
					id: food.id,
					name: food.name,
					image: food.image,
					price: food.price,
					rating: food.rating,
					category: food.category,
					restaurantName: food.restaurantName,
					restaurantSlug: food.restaurantSlug,
					description: food.description,
					isVegetarian: food.isVegetarian,
					deliveryTime: food.deliveryTime,
					isAvailable: food.isAvailable,
					quantity: food.quantity,
					addedAt: Date.now()
				}
			];
		});
	}, []);

	const toggleFavoriteRestaurant = useCallback((restaurant) => {
		setFavoriteRestaurants((prev) => {
			const exists = prev.some((r) => r.slug === restaurant.slug);
			if (exists) {
				return prev.filter((r) => r.slug !== restaurant.slug);
			}
			return [
				...prev,
				{
					slug: restaurant.slug,
					name: restaurant.name,
					image: restaurant.image,
					rating: restaurant.rating,
					deliveryTime: restaurant.deliveryTime,
					description: restaurant.description,
					addedAt: Date.now()
				}
			];
		});
	}, []);

	const isFoodFavorited = useCallback(
		(foodId) => favoriteFoods.some((f) => f.id === foodId),
		[favoriteFoods]
	);

	const isRestaurantFavorited = useCallback(
		(slug) => favoriteRestaurants.some((r) => r.slug === slug),
		[favoriteRestaurants]
	);

	const clearFavorites = useCallback(() => {
		setFavoriteFoods([]);
		setFavoriteRestaurants([]);
	}, []);

	const favoritesCount = favoriteFoods.length + favoriteRestaurants.length;

	const value = useMemo(
		() => ({
			favoriteFoods,
			favoriteRestaurants,
			favoritesCount,
			toggleFavoriteFood,
			toggleFavoriteRestaurant,
			isFoodFavorited,
			isRestaurantFavorited,
			clearFavorites
		}),
		[favoriteFoods, favoriteRestaurants, favoritesCount, toggleFavoriteFood, toggleFavoriteRestaurant, isFoodFavorited, isRestaurantFavorited, clearFavorites]
	);

	return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
