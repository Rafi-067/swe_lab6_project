import seedData from "./homeSeedData.json";
import { foodImageMap, restaurantImageMap } from "./homeImages";
import { slugify } from "../utils/slugify";

const resolveImage = (imageKey, imageMap) => imageMap[imageKey] ?? "";
const buildFoodId = (restaurantSlug, foodName) => `${restaurantSlug}-${slugify(foodName)}`;

export const restaurants = seedData.restaurants.map((restaurant) => ({
  ...restaurant,
  slug: slugify(restaurant.name),
  image: resolveImage(restaurant.imageKey, restaurantImageMap)
}));

const restaurantByName = new Map(restaurants.map((restaurant) => [restaurant.name, restaurant]));

export const foodItems = seedData.foodItems.map((foodItem) => ({
  ...foodItem,
  restaurantSlug: restaurantByName.get(foodItem.restaurantName)?.slug ?? slugify(foodItem.restaurantName),
  id: buildFoodId(
    restaurantByName.get(foodItem.restaurantName)?.slug ?? slugify(foodItem.restaurantName),
    foodItem.name
  ),
  restaurantImage: restaurantByName.get(foodItem.restaurantName)?.image ?? "",
  image: resolveImage(foodItem.imageKey, foodImageMap),
  deliveryTime: restaurantByName.get(foodItem.restaurantName)?.deliveryTime ?? "",
  isVegetarian: Boolean(foodItem.isVegetarian)
}));

export function getRestaurantBySlug(slug) {
	return restaurants.find((restaurant) => restaurant.slug === slug);
}

export function getFoodsForRestaurantSlug(slug) {
	return foodItems.filter((foodItem) => foodItem.restaurantSlug === slug);
}

export function getFoodById(foodId) {
  return foodItems.find((foodItem) => foodItem.id === foodId);
}