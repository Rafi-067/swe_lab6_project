import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useCart } from "../context/useCart";
import { useFavorites } from "../context/useFavorites";
import { fetchRestaurantWithFoodsBySlug } from "../services/restaurantService";
import { fetchMyOrders } from "../services/orderService";
import { createReview, fetchRestaurantReviews } from "../services/reviewService";
import { useAuth } from "../context/useAuth";
import ReviewForm from "../components/common/ReviewForm";
import ReviewsList from "../components/common/ReviewsList";
import HeartButton from "../components/common/HeartButton";
import {
	getFoodsForRestaurantSlug,
	getRestaurantBySlug
} from "../data/homeData";

function isOutOfStock(food) {
	return Number.isFinite(Number(food.quantity)) && Number(food.quantity) <= 0;
}

function RestaurantDetails() {
	const { restaurantSlug } = useParams();
	const [restaurant, setRestaurant] = useState(null);
	const [foods, setFoods] = useState([]);
	const [reviews, setReviews] = useState([]);
	const [reviewMode, setReviewMode] = useState("RESTAURANT");
	const [reviewFilter, setReviewFilter] = useState("ALL");
	const [selectedFoodId, setSelectedFoodId] = useState("");
	const [orders, setOrders] = useState([]);
	const [reviewNotice, setReviewNotice] = useState("");
	const [reviewError, setReviewError] = useState("");
	const [notFound, setNotFound] = useState(false);
	const { addToCart } = useCart();
	const { isRestaurantFavorited, toggleFavoriteRestaurant } = useFavorites();
	const { isAuthenticated } = useAuth();

	useEffect(() => {
		fetchRestaurantWithFoodsBySlug(restaurantSlug)
			.then((response) => {
				setRestaurant(response.restaurant);
				setFoods(response.foods);
				setNotFound(false);
			})
			.catch(() => {
				const fallbackRestaurant = getRestaurantBySlug(restaurantSlug);
				if (fallbackRestaurant) {
					setRestaurant(fallbackRestaurant);
					setFoods(getFoodsForRestaurantSlug(restaurantSlug));
					setNotFound(false);
					return;
				}

				setNotFound(true);
			});
	}, [restaurantSlug]);

	useEffect(() => {
		if (!restaurant?.id) {
			return;
		}

		fetchRestaurantReviews(restaurant.id, reviewFilter)
			.then((response) => setReviews(response))
			.catch(() => setReviews([]));
	}, [restaurant?.id, reviewFilter]);

	useEffect(() => {
		if (!isAuthenticated || !restaurant?.id) {
			return;
		}

		fetchMyOrders()
			.then((response) => setOrders(response.orders || []))
			.catch(() => setOrders([]));
	}, [isAuthenticated, restaurant?.id]);

	const eligibleFoodOptions = useMemo(() => {
		if (!restaurant?.id || orders.length === 0) {
			return [];
		}

		const foodMap = new Map();

		orders.forEach((order) => {
			if (order.status !== "DELIVERED") {
				return;
			}

			(order.orderItems || []).forEach((item) => {
				const foodItem = item.foodItem;
				if (foodItem?.restaurant?.id === restaurant.id) {
					foodMap.set(foodItem.id, {
						id: foodItem.id,
						name: foodItem.name
					});
				}
			});
		});

		return Array.from(foodMap.values());
	}, [orders, restaurant]);

	const canLeaveReview = isAuthenticated && restaurant?.id && eligibleFoodOptions.length > 0;
	const activeFoodReviewId = selectedFoodId || eligibleFoodOptions[0]?.id || "";

	const handleReviewFilterChange = (nextFilter) => {
		setReviewFilter(nextFilter);
	};

	const refreshReviews = async () => {
		if (!restaurant?.id) {
			return;
		}

		const response = await fetchRestaurantReviews(restaurant.id, reviewFilter);
		setReviews(response);
	};

	const handleRestaurantReviewSubmit = async ({ rating, comment, photos }) => {
		if (!restaurant?.id) {
			return;
		}

		setReviewError("");
		setReviewNotice("");
		try {
			await createReview({
				type: "RESTAURANT",
				restaurantId: restaurant.id,
				rating,
				comment,
				photos
			});
			await refreshReviews();
			setReviewNotice("Restaurant review posted successfully.");
		} catch (error) {
			setReviewError(error?.response?.data?.message || "Failed to submit review");
			throw error;
		}
	};

	const handleFoodReviewSubmit = async ({ rating, comment, photos }) => {
		if (!activeFoodReviewId) {
			throw new Error("Select a food item first");
		}

		setReviewError("");
		setReviewNotice("");
		try {
			await createReview({
				type: "FOOD",
				foodItemId: activeFoodReviewId,
				rating,
				comment,
				photos
			});
			await refreshReviews();
			setReviewNotice("Food review posted successfully.");
		} catch (error) {
			setReviewError(error?.response?.data?.message || "Failed to submit review");
			throw error;
		}
	};

	const reviewSummaryLabel = reviewFilter === "ALL"
		? "All reviews"
		: reviewFilter === "RESTAURANT"
			? "Restaurant reviews"
			: "Food reviews";

	if (notFound) {
		return <Navigate to="/not-found" replace />;
	}

	if (!restaurant) {
		return (
			<>
				<Navbar />
				<main className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
					<p className="text-sm text-slate-600">Loading restaurant details...</p>
				</main>
				<Footer />
			</>
		);
	}

	return (
		<>
			<Navbar />
			<main className="mx-auto w-full max-w-7xl pb-10 pt-6">
				<section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
					<div className="grid gap-6 p-5 md:grid-cols-[220px_1fr] md:items-center md:p-8">
						<div className="relative rounded-2xl bg-slate-50 p-4">
							<img
								src={restaurant.image}
								alt={restaurant.name}
								className="h-44 w-full object-contain"
							/>
							<span className="absolute top-3 right-3">
								<HeartButton
									isFavorited={isRestaurantFavorited(restaurant.slug)}
									onToggle={() => toggleFavoriteRestaurant(restaurant)}
									size={18}
								/>
							</span>
						</div>

						<div>
							<p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Restaurant</p>
							<h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">{restaurant.name}</h1>
							<p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{restaurant.description}</p>

							<div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-600">
								<span className="rounded-full bg-slate-100 px-3 py-1 font-medium">Rating {restaurant.rating} ⭐</span>
								<span className="rounded-full bg-slate-100 px-3 py-1 font-medium">Delivery {restaurant.deliveryTime}</span>
								<span className="rounded-full bg-slate-100 px-3 py-1 font-medium">{foods.length} items</span>
								<span className="rounded-full bg-teal-50 px-3 py-1 font-medium text-teal-700">{reviews.length} reviews</span>
							</div>
						</div>
					</div>
				</section>

				<section className="mt-8">
					<div className="mb-4 flex items-center justify-between gap-4">
						<div>
							<h2 className="text-2xl font-extrabold tracking-tight text-slate-900">All Foods</h2>
							<p className="mt-1 text-sm text-slate-600">Menu items available from {restaurant.name}.</p>
						</div>
						<Link to="/" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
							Back home
						</Link>
					</div>

					<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
						{foods.map((food) => (
							<article key={food.id} className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
								<Link to={`/foods/${food.id}`} className="block bg-slate-50 p-4">
									<img src={food.image} alt={food.name} className="h-44 w-full object-contain" />
								</Link>
								<div className="flex h-full flex-col p-4">
									<div className="flex items-start justify-between gap-4">
										<div>
											<Link to={`/foods/${food.id}`}>
												<h3 className="text-lg font-semibold text-slate-900 hover:text-teal-700">{food.name}</h3>
											</Link>
											<p className="mt-1 text-sm text-slate-500">{food.category}</p>
										</div>
										<span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700">${food.price.toFixed(2)}</span>
									</div>
									<p className="mt-3 text-sm leading-6 text-slate-600">{food.description}</p>
								<div className="mt-4 mb-3 flex items-center justify-between text-sm text-slate-500">
									<span>Rating {food.rating} ⭐</span>
									<span>{food.isAvailable ? "Available" : "Unavailable"}</span>
								</div>
								<button
									type="button"
									onClick={() => addToCart(food, 1)}
									disabled={isOutOfStock(food)}
									className="mt-auto pt-1 w-full rounded-full bg-teal-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
									>
										{isOutOfStock(food) ? "Out of stock" : "Add to cart"}
									</button>
								</div>
							</article>
						))}
					</div>
				</section>

				<section id="reviews" className="mt-10 space-y-5">
					<div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Reviews</h2>
							<p className="mt-1 text-sm text-slate-600">See what everyone is saying about {restaurant.name}.</p>
						</div>
						<div className="flex flex-wrap gap-2">
							{["ALL", "RESTAURANT", "FOOD"].map((filter) => (
								<button
									key={filter}
									type="button"
									onClick={() => handleReviewFilterChange(filter)}
									className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide transition ${
										reviewFilter === filter
											? "bg-teal-700 text-white"
											: "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
									}`}
								>
									{filter === "ALL" ? "All" : filter === "RESTAURANT" ? "Restaurant" : "Food"}
								</button>
							))}
						</div>
					</div>

					{canLeaveReview ? (
						<div className="grid gap-6 lg:grid-cols-[1fr_360px]">
							<div className="space-y-4">
								<div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
									<div className="flex flex-wrap items-center justify-between gap-3">
										<div>
											<p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">Write a review</p>
											<h3 className="mt-1 text-xl font-bold text-slate-900">Leave feedback for {reviewSummaryLabel.toLowerCase()}</h3>
										</div>
										<div className="flex gap-2 rounded-full bg-slate-100 p-1 text-sm font-semibold text-slate-600">
											<button
												type="button"
												onClick={() => setReviewMode("RESTAURANT")}
												className={`rounded-full px-4 py-1.5 transition ${reviewMode === "RESTAURANT" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
											>
												Restaurant
											</button>
											<button
												type="button"
												onClick={() => setReviewMode("FOOD")}
												className={`rounded-full px-4 py-1.5 transition ${reviewMode === "FOOD" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
											>
												Food
											</button>
										</div>
									</div>

									{reviewNotice && <p className="mt-4 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">{reviewNotice}</p>}
									{reviewError && <p className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{reviewError}</p>}

									{reviewMode === "RESTAURANT" ? (
										<div className="mt-5">
											<ReviewForm type="restaurant" onSubmit={handleRestaurantReviewSubmit} />
										</div>
									) : (
										<div className="mt-5 space-y-4">
											<label className="block text-sm font-semibold text-slate-700" htmlFor="review-food-select">
												Choose a food item
											</label>
											<select
												id="review-food-select"
												value={activeFoodReviewId}
												onChange={(event) => setSelectedFoodId(event.target.value)}
												className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
											>
												{eligibleFoodOptions.map((foodOption) => (
													<option key={foodOption.id} value={foodOption.id}>
														{foodOption.name}
													</option>
												))}
											</select>
											<ReviewForm type="food" onSubmit={handleFoodReviewSubmit} />
										</div>
									)}
								</div>
							</div>

							<div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
								<p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">Public feed</p>
								<h3 className="mt-1 text-xl font-bold text-slate-900">{reviewSummaryLabel}</h3>
								<p className="mt-1 text-sm text-slate-600">Every customer can see these reviews.</p>
								<div className="mt-5">
									<ReviewsList reviews={reviews} baseRating={restaurant.rating} />
								</div>
							</div>
						</div>
					) : (
						<div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600 shadow-sm">
							{isAuthenticated
								? "Place and complete a delivered order from this restaurant to unlock reviews."
								: (
									<span>
										Log in after a delivered order to leave a review. <Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800">Log in</Link>
									</span>
								)}
						</div>
					)}
				</section>
			</main>
			<Footer />
		</>
	);
}

export default RestaurantDetails;
