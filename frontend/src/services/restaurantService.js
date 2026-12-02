import api from "./api";
import { restaurantImageMap } from "../data/homeImages";
import { fetchFoods } from "./foodService";

function resolveRestaurantImage(imageKey) {
	if (!imageKey) return "";
	if (imageKey.startsWith("data:") || imageKey.startsWith("http")) return imageKey;
	return restaurantImageMap[imageKey] || "";
}

function toRestaurantModel(item) {
	return {
		id: item.id,
		name: item.name,
		slug: item.slug,
		image: resolveRestaurantImage(item.imageKey),
		imageKey: item.imageKey,
		description: item.description || "",
		rating: item.rating,
		deliveryTime: item.deliveryTime || ""
	};
}

export async function fetchRestaurants() {
	const { data } = await api.get("/restaurants");
	return (data.restaurants || []).map(toRestaurantModel);
}

export async function fetchRestaurantBySlug(slug) {
	const { data } = await api.get(`/restaurants/slug/${slug}`);
	return toRestaurantModel(data.restaurant);
}

export async function fetchRestaurantWithFoodsBySlug(slug) {
	const restaurant = await fetchRestaurantBySlug(slug);
	const foods = await fetchFoods();
	return {
		restaurant,
		foods: foods.filter((food) => food.restaurantSlug === slug)
	};
}

