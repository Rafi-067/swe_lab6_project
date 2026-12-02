import api from "./api";
import { foodImageMap, restaurantImageMap } from "../data/homeImages";

function resolveImage(target) {
	if (!target?.imageKey) return "";
	if (target.imageKey.startsWith("data:") || target.imageKey.startsWith("http")) return target.imageKey;
	return target.type === "food" ? foodImageMap[target.imageKey] || "" : restaurantImageMap[target.imageKey] || "";
}

function toOfferModel(offer) {
	return {
		id: offer.id,
		title: offer.title,
		description: offer.description || "",
		discountPercentage: offer.discountPercentage,
		expiresAt: offer.expiresAt,
		targetType: offer.targetType,
		target: {
			...offer.target,
			image: resolveImage(offer.target)
		}
	};
}

export async function fetchPublicOffers() {
	const { data } = await api.get("/offers");
	return (data.offers || []).map(toOfferModel);
}
