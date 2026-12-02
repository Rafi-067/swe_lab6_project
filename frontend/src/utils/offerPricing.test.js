import { describe, expect, it } from "vitest";
import { applyOfferPrice, getBestOfferForFood } from "./offerPricing";

const food = {
	id: "food-1",
	restaurantId: "restaurant-1",
	price: "19.99"
};

describe("offer pricing", () => {
	it("selects the highest matching food or restaurant offer", () => {
		const offers = [
			{ targetType: "food", target: { id: "other-food" }, discountPercentage: 90 },
			{ targetType: "restaurant", target: null, discountPercentage: 90 },
			{ targetType: "restaurant", target: { id: "restaurant-1" }, discountPercentage: 10 },
			{ targetType: "food", target: { id: "food-1" }, discountPercentage: 25 },
			{ targetType: "restaurant", target: { id: "restaurant-1" }, discountPercentage: 20 }
		];

		expect(getBestOfferForFood(food, offers)).toBe(offers[3]);
	});

	it("returns no offer when none of the targets match", () => {
		expect(
			getBestOfferForFood(food, [
				{ targetType: "food", target: { id: "other-food" } },
				{ targetType: "restaurant", target: { id: "other-restaurant" } },
				{ targetType: "other", target: { id: "food-1" } }
			])
		).toBeNull();
	});

	it("preserves the original price when there is no offer", () => {
		expect(applyOfferPrice({ id: "food-2" })).toEqual({
			id: "food-2",
			originalPrice: 0,
			discountedPrice: 0,
			discountPercentage: 0,
			offerTitle: ""
		});
	});

	it("applies a matching percentage discount and rounds to cents", () => {
		const offers = [
			{
				title: "Lunch special",
				targetType: "restaurant",
				target: { id: "restaurant-1" },
				discountPercentage: 20
			},
			{
				title: "Food special",
				targetType: "food",
				target: { id: "food-1" },
				discountPercentage: 25
			},
			{
				title: "Smaller special",
				targetType: "food",
				target: { id: "food-1" },
				discountPercentage: 15
			}
		];

		expect(applyOfferPrice(food, offers)).toEqual({
			...food,
			originalPrice: 19.99,
			price: 14.99,
			discountedPrice: 14.99,
			discountPercentage: 25,
			offerTitle: "Food special"
		});
	});

	it("supports a matching offer with a zero discount", () => {
		const zeroDiscountOffer = {
			title: "No discount",
			targetType: "food",
			target: { id: "food-1" },
			discountPercentage: 0
		};

		expect(
			getBestOfferForFood(food, [
				zeroDiscountOffer,
				{
					targetType: "food",
					target: { id: "food-1" }
				}
			])
		).toBe(zeroDiscountOffer);

		expect(
			applyOfferPrice(food, [zeroDiscountOffer])
		).toMatchObject({
			price: 19.99,
			discountPercentage: 0,
			offerTitle: zeroDiscountOffer.title
		});
	});
});
