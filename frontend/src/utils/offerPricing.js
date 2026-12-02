export function getBestOfferForFood(food, offers = []) {
	return offers.reduce((bestOffer, offer) => {
		const isFoodOffer = offer.targetType === "food" && offer.target?.id === food.id;
		const isRestaurantOffer =
			offer.targetType === "restaurant" &&
			offer.target?.id &&
			offer.target.id === food.restaurantId;

		if (!isFoodOffer && !isRestaurantOffer) {
			return bestOffer;
		}

		if (!bestOffer || Number(offer.discountPercentage || 0) > Number(bestOffer.discountPercentage || 0)) {
			return offer;
		}

		return bestOffer;
	}, null);
}

export function applyOfferPrice(food, offers = []) {
	const offer = getBestOfferForFood(food, offers);
	const originalPrice = Number(food.price || 0);

	if (!offer) {
		return {
			...food,
			originalPrice,
			discountedPrice: originalPrice,
			discountPercentage: 0,
			offerTitle: ""
		};
	}

	const discountPercentage = Number(offer.discountPercentage || 0);
	const discountedPrice = Number((originalPrice * (1 - discountPercentage / 100)).toFixed(2));

	return {
		...food,
		originalPrice,
		price: discountedPrice,
		discountedPrice,
		discountPercentage,
		offerTitle: offer.title
	};
}
