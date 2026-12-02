import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import ReviewsList from "../components/common/ReviewsList";
import { useAuth } from "../context/useAuth";
import { fetchRestaurants } from "../services/restaurantService";
import { fetchMyReviews, fetchReviews } from "../services/reviewService";

const reviewTypes = [
	{ value: "ALL", label: "All" },
	{ value: "RESTAURANT", label: "Restaurant" },
	{ value: "FOOD", label: "Food" }
];

function Reviews() {
	const { isAuthenticated } = useAuth();
	const [reviews, setReviews] = useState([]);
	const [myReviews, setMyReviews] = useState([]);
	const [restaurants, setRestaurants] = useState([]);
	const [type, setType] = useState("ALL");
	const [restaurantId, setRestaurantId] = useState("");
	const [activeView, setActiveView] = useState("all");
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		fetchRestaurants()
			.then((response) => setRestaurants(response))
			.catch(() => setRestaurants([]));
	}, []);

	useEffect(() => {
		let isCurrent = true;

		async function loadReviews() {
			try {
				setIsLoading(true);
				setError("");
				const params = {
					type,
					...(restaurantId ? { restaurantId } : {})
				};
				const [publicReviews, userReviews] = await Promise.all([
					fetchReviews(params),
					isAuthenticated ? fetchMyReviews() : Promise.resolve([])
				]);

				if (!isCurrent) return;
				setReviews(publicReviews);
				setMyReviews(userReviews);
			} catch (requestError) {
				if (isCurrent) {
					setError(requestError?.response?.data?.message || "Failed to load reviews");
					setReviews([]);
				}
			} finally {
				if (isCurrent) setIsLoading(false);
			}
		}

		loadReviews();

		return () => {
			isCurrent = false;
		};
	}, [isAuthenticated, restaurantId, type]);

	const visibleReviews = activeView === "mine" ? myReviews : reviews;
	const averageRating = useMemo(() => {
		if (visibleReviews.length === 0) return 0;
		return visibleReviews.reduce((sum, review) => sum + review.rating, 0) / visibleReviews.length;
	}, [visibleReviews]);

	return (
		<div className="app-page">
			<Navbar />
			<main className="app-main mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
				<div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
					<div>
						<p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Community feedback</p>
						<h1 className="text-3xl font-black tracking-tight text-slate-950">Reviews</h1>
						<p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
							Browse customer reviews across restaurants and foods. To write one, open a restaurant page after a delivered order.
						</p>
					</div>
					<Link
						to="/restaurants"
						className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
					>
						Find restaurants
					</Link>
				</div>

				<div className="mt-6 grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_auto_auto] lg:items-center">
					<div className="flex flex-wrap gap-2">
						{reviewTypes.map((item) => (
							<button
								key={item.value}
								type="button"
								onClick={() => setType(item.value)}
								className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
									type === item.value
										? "bg-teal-700 text-white"
										: "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
								}`}
							>
								{item.label}
							</button>
						))}
					</div>

					<select
						value={restaurantId}
						onChange={(event) => setRestaurantId(event.target.value)}
						className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
					>
						<option value="">All restaurants</option>
						{restaurants.map((restaurant) => (
							<option key={restaurant.id} value={restaurant.id}>
								{restaurant.name}
							</option>
						))}
					</select>

					<div className="flex rounded-lg bg-slate-100 p-1 text-sm font-semibold">
						<button
							type="button"
							onClick={() => setActiveView("all")}
							className={`rounded-md px-3 py-1.5 ${activeView === "all" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}
						>
							All reviews
						</button>
						<button
							type="button"
							onClick={() => setActiveView("mine")}
							disabled={!isAuthenticated}
							className={`rounded-md px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-50 ${
								activeView === "mine" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"
							}`}
						>
							My reviews
						</button>
					</div>
				</div>

				<div className="mt-6 grid gap-4 sm:grid-cols-3">
					<Metric label="Visible reviews" value={visibleReviews.length} />
					<Metric label="Average rating" value={averageRating ? averageRating.toFixed(1) : "0.0"} />
					<Metric label="Restaurants" value={restaurants.length} />
				</div>

				{error && <p className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

				<section className="mt-6">
					{isLoading ? (
						<div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading reviews...</div>
					) : activeView === "mine" && !isAuthenticated ? (
						<div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
							<p className="font-semibold text-slate-800">Log in to view your reviews</p>
							<Link to="/login" className="mt-4 inline-flex rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white">
								Log in
							</Link>
						</div>
					) : (
						<ReviewsList reviews={visibleReviews} />
					)}
				</section>
			</main>
			<Footer />
		</div>
	);
}

function Metric({ label, value }) {
	return (
		<div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
			<p className="text-sm font-semibold text-slate-500">{label}</p>
			<p className="mt-1 text-2xl font-black text-slate-950">{value}</p>
		</div>
	);
}

export default Reviews;
