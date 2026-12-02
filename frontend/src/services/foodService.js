import api from "./api";
import { foodImageMap, restaurantImageMap } from "../data/homeImages";

function resolveRestaurantImage(imageKey) {
	if (!imageKey) return "";
	if (imageKey.startsWith("data:") || imageKey.startsWith("http")) return imageKey;
	return restaurantImageMap[imageKey] || "";
}

function toFoodModel(item) {
	const imageSource =
		item.imageKey?.startsWith("data:") || item.imageKey?.startsWith("http")
			? item.imageKey
			: foodImageMap[item.imageKey] || "";

	return {
		id: item.id,
		name: item.name,
		description: item.description || "",
		price: item.price,
		image: imageSource,
		imageKey: item.imageKey,
		rating: item.rating,
		category: item.category || "Other",
		isAvailable: Boolean(item.isAvailable),
		quantity: item.quantity || 0,
		isVegetarian: Boolean(item.isVegetarian),
		restaurantId: item.restaurant?.id,
		restaurantName: item.restaurant?.name || "Unknown",
		restaurantSlug: item.restaurant?.slug || "",
		restaurantImage: resolveRestaurantImage(item.restaurant?.imageKey),
		deliveryTime: item.restaurant?.deliveryTime || ""
	};
}


export async function fetchFoods() {
	const { data } = await api.get("/foods");

	return (data.foods || []).map(toFoodModel);
}

export async function fetchFoodById(id) {
	const { data } = await api.get(`/foods/${id}`);
	return toFoodModel(data.food);
}

