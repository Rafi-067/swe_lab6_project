import { createContext, useEffect, useMemo, useState, useCallback } from "react";
import { useAuth } from "./useAuth";

const ReviewsContext = createContext(null);

const STORAGE_KEY = "userReviews";

function getUserStorageKey(baseKey, user) {
	const userId = user?.id ? encodeURIComponent(user.id) : "anonymous";
	return `${baseKey}:${userId}`;
}

function loadReviews(key) {
	try {
		const data = localStorage.getItem(key);
		return data ? JSON.parse(data) : [];
	} catch {
		return [];
	}
}

function saveReviews(key, reviews) {
	try {
		localStorage.setItem(key, JSON.stringify(reviews));
	} catch {
		// localStorage full — silently fail
	}
}

/** Generate a simple unique ID */
function generateId() {
	return `review_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function ReviewsProvider({ children }) {
	const { user } = useAuth();
	const storageKey = useMemo(() => getUserStorageKey(STORAGE_KEY, user), [user]);
	const [reviews, setReviews] = useState([]);
	const [hydratedKey, setHydratedKey] = useState("");

	useEffect(() => {
		queueMicrotask(() => {
			setReviews(loadReviews(storageKey));
			setHydratedKey(storageKey);
		});
	}, [storageKey]);

	useEffect(() => {
		if (hydratedKey !== storageKey) return;
		saveReviews(storageKey, reviews);
	}, [reviews, storageKey, hydratedKey]);

	const addFoodReview = useCallback(
		({ foodId, rating, comment, photos = [] }) => {
			const review = {
				id: generateId(),
				type: "food",
				targetId: foodId,
				userId: user?.id || "anonymous",
				userName: user?.name || "Anonymous",
				rating,
				comment,
				photos,
				createdAt: new Date().toISOString()
			};
			setReviews((prev) => [review, ...prev]);
			return review;
		},
		[user]
	);

	const addRestaurantReview = useCallback(
		({ restaurantSlug, rating, comment, photos = [] }) => {
			const review = {
				id: generateId(),
				type: "restaurant",
				targetId: restaurantSlug,
				userId: user?.id || "anonymous",
				userName: user?.name || "Anonymous",
				rating,
				comment,
				photos,
				createdAt: new Date().toISOString()
			};
			setReviews((prev) => [review, ...prev]);
			return review;
		},
		[user]
	);

	const getReviewsForFood = useCallback(
		(foodId) => reviews.filter((r) => r.type === "food" && r.targetId === foodId),
		[reviews]
	);

	const getReviewsForRestaurant = useCallback(
		(slug) => reviews.filter((r) => r.type === "restaurant" && r.targetId === slug),
		[reviews]
	);

	const getAverageRating = useCallback(
		(targetId) => {
			const targetReviews = reviews.filter((r) => r.targetId === targetId);
			if (targetReviews.length === 0) return 0;
			return targetReviews.reduce((sum, r) => sum + r.rating, 0) / targetReviews.length;
		},
		[reviews]
	);

	const getReviewCount = useCallback(
		(targetId) => reviews.filter((r) => r.targetId === targetId).length,
		[reviews]
	);

	const value = useMemo(
		() => ({
			reviews,
			addFoodReview,
			addRestaurantReview,
			getReviewsForFood,
			getReviewsForRestaurant,
			getAverageRating,
			getReviewCount
		}),
		[reviews, addFoodReview, addRestaurantReview, getReviewsForFood, getReviewsForRestaurant, getAverageRating, getReviewCount]
	);

	return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>;
}
