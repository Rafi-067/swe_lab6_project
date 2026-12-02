import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { fetchMyOrders } from "../services/orderService";
import { createReview } from "../services/reviewService";
import ReviewForm from "../components/common/ReviewForm";
import { useAuth } from "../context/useAuth";

function Orders() {
	const { user } = useAuth();
	const [orders, setOrders] = useState([]);
	const [error, setError] = useState("");
	const [reviewError, setReviewError] = useState("");
	const [reviewNotice, setReviewNotice] = useState("");
	const [activeReviewTarget, setActiveReviewTarget] = useState(null);
	const [isLoading, setIsLoading] = useState(true);

	const getDeliveredRestaurants = (order) => {
		if (order.status !== "DELIVERED") {
			return [];
		}

		return Array.from(
			new Map(
				(order.orderItems || [])
					.map((item) => item.foodItem?.restaurant)
					.filter(Boolean)
					.map((restaurant) => [restaurant.id, restaurant])
			).values()
		);
	};

	const getDeliveredFoods = (order) => {
		if (order.status !== "DELIVERED") {
			return [];
		}

		return Array.from(
			new Map(
				(order.orderItems || [])
					.map((item) => item.foodItem)
					.filter(Boolean)
					.map((foodItem) => [foodItem.id, foodItem])
			).values()
		);
	};

	const handleReviewSubmit = async ({ rating, comment, photos }) => {
		if (!activeReviewTarget) {
			return;
		}

		setReviewError("");
		setReviewNotice("");

		try {
			await createReview({
				type: activeReviewTarget.type,
				orderId: activeReviewTarget.orderId,
				restaurantId: activeReviewTarget.restaurantId,
				foodItemId: activeReviewTarget.foodItemId,
				rating,
				comment,
				photos
			});

			setReviewNotice(`Review posted for ${activeReviewTarget.label}.`);
			setActiveReviewTarget(null);
		} catch (requestError) {
			const message = requestError?.response?.data?.message || "Failed to post review";
			setReviewError(message);
			throw requestError;
		}
	};

	useEffect(() => {
		fetchMyOrders()
			.then((data) => setOrders(data.orders || []))
			.catch((requestError) => setError(requestError?.response?.data?.message || "Failed to load orders"))
			.finally(() => setIsLoading(false));
	}, []);

	return (
		<div className="app-page">
			<Navbar />
			<main className="app-main mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
				<div className="mb-6 flex items-center justify-between gap-3">
					<h1 className="text-3xl font-black tracking-tight text-slate-950">My Orders</h1>
					<Link
						to="/foods"
						className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
					>
						Order more
					</Link>
				</div>

				{isLoading && <p className="text-sm text-slate-600">Loading orders...</p>}
				{error && <p className="text-sm text-red-600">{error}</p>}

				{!isLoading && !error && orders.length === 0 ? (
					<div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
						<p className="text-slate-700">You have no orders yet.</p>
					</div>
				) : (
					<div className="space-y-4">
						{orders.map((order) => (
							<article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
								{order.userId === user?.id && getDeliveredRestaurants(order).length > 0 && order.status === "DELIVERED" && (
									<div className="mb-4 rounded-2xl border border-teal-100 bg-teal-50/70 p-4">
										<p className="text-sm font-semibold text-teal-900">Review your delivered order</p>
										<p className="mt-1 text-xs text-teal-800">Share feedback so everyone can see it on restaurant and reviews pages.</p>
										<div className="mt-3 flex flex-wrap gap-2">
											{getDeliveredRestaurants(order).map((restaurant) => (
												<button
													key={restaurant.id}
													type="button"
													onClick={() => setActiveReviewTarget({
														orderId: order.id,
														type: "RESTAURANT",
														restaurantId: restaurant.id,
														label: restaurant.name
													})}
													className="rounded-full bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
												>
													Review {restaurant.name}
												</button>
											))}
											{getDeliveredFoods(order).map((foodItem) => (
												<button
													key={foodItem.id}
													type="button"
													onClick={() => setActiveReviewTarget({
														orderId: order.id,
														type: "FOOD",
														foodItemId: foodItem.id,
														label: foodItem.name
													})}
													className="rounded-full border border-teal-200 bg-white px-4 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
												>
													Review {foodItem.name}
												</button>
											))}
										</div>
										{reviewNotice && <p className="mt-3 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">{reviewNotice}</p>}
										{reviewError && <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{reviewError}</p>}
										{activeReviewTarget?.orderId === order.id && (
											<div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
												<div className="mb-3 flex items-center justify-between gap-3">
													<div>
														<p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Posting review</p>
														<p className="text-sm font-bold text-slate-900">{activeReviewTarget.label}</p>
													</div>
													<button
														type="button"
														onClick={() => setActiveReviewTarget(null)}
														className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
													>
														Close
													</button>
												</div>
												<ReviewForm
													type={activeReviewTarget.type === "RESTAURANT" ? "restaurant" : "food"}
													onSubmit={handleReviewSubmit}
												/>
											</div>
										)}
									</div>
								)}

								<div className="flex flex-wrap items-center justify-between gap-3">
									<div>
										<p className="text-xs font-semibold uppercase text-slate-500">Order ID</p>
										<p className="text-base font-semibold text-slate-900">{order.id}</p>
									</div>
									<span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700">
										{order.status === "DELIVERED" ? "COMPLETED" : order.status}
									</span>
								</div>

								<div className="mt-4 space-y-2">
									{(order.orderItems || []).map((item) => (
										<div key={item.id} className="flex items-center justify-between text-sm text-slate-700">
											<span>
												{item.foodItem?.name || "Food item"} x {item.quantity}
											</span>
											<span>${(item.price * item.quantity).toFixed(2)}</span>
										</div>
									))}
								</div>

								<div className="mt-4 border-t border-slate-200 pt-3 text-sm text-slate-600">
									<p>Total: <span className="font-semibold text-slate-900">${Number(order.totalPrice).toFixed(2)}</span></p>
									<p>Payment: {order.paymentMethod}</p>
								</div>

								<div className="mt-4 flex flex-wrap gap-2">
									<Link
										to={`/delivery/${order.id}`}
										className="rounded-full bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
									>
										Track order
									</Link>
									{order.status === "DELIVERED" && (
										<Link
											to="/returns"
											className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
										>
											Request return
										</Link>
									)}
								</div>
							</article>
						))}
					</div>
				)}
			</main>
			<Footer />
		</div>
	);
}

export default Orders;
