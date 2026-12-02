import api from "./api";

export async function fetchReviews(params = {}) {
	const { data } = await api.get("/reviews", { params });
	return data.reviews || [];
}

export async function fetchMyReviews() {
	const { data } = await api.get("/reviews/mine");
	return data.reviews || [];
}

export async function fetchRestaurantReviews(restaurantId, type = "ALL") {
	const { data } = await api.get(`/reviews/restaurant/${restaurantId}`, {
		params: { type }
	});

	return data.reviews || [];
}

export async function createReview(payload) {
	const { data } = await api.post("/reviews", payload);
	return data.review;
}
