import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import HeartButton from "../components/common/HeartButton";
import { useFavorites } from "../context/useFavorites";
import { useCart } from "../context/useCart";

function isOutOfStock(food) {
	return Number.isFinite(Number(food.quantity)) && Number(food.quantity) <= 0;
}

function Favorites() {
	const [activeTab, setActiveTab] = useState("foods");
	const {
		favoriteFoods,
		favoriteRestaurants,
		toggleFavoriteFood,
		toggleFavoriteRestaurant
	} = useFavorites();
	const { addToCart } = useCart();

	const tabs = [
		{ key: "foods", label: "Saved Foods", count: favoriteFoods.length },
		{ key: "restaurants", label: "Saved Restaurants", count: favoriteRestaurants.length }
	];

	return (
		<div className="app-page">
			<Navbar />
			<main className="app-main mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
				<div className="mb-6 flex items-center justify-between gap-3">
					<div>
						<h1 className="text-3xl font-black tracking-tight text-slate-950">My Wishlist</h1>
						<p className="mt-1 text-sm text-slate-600">
							Your saved foods and restaurants in one place.
						</p>
					</div>
					<Link
						to="/foods"
						className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
					>
						Browse foods
					</Link>
				</div>

				{/* Tabs */}
				<div className="favorites-tabs mb-6">
					{tabs.map((tab) => (
						<button
							key={tab.key}
							type="button"
							onClick={() => setActiveTab(tab.key)}
							className={`favorites-tab ${activeTab === tab.key ? "favorites-tab-active" : ""}`}
						>
							{tab.label}
							{tab.count > 0 && (
								<span className={`favorites-tab-badge ${activeTab === tab.key ? "favorites-tab-badge-active" : ""}`}>
									{tab.count}
								</span>
							)}
						</button>
					))}
				</div>

				{/* Favorite Foods Tab */}
				{activeTab === "foods" && (
					<>
						{favoriteFoods.length === 0 ? (
							<div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-12 text-center shadow-sm">
								<div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-red-50">
									<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.5">
										<path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
									</svg>
								</div>
								<p className="text-lg font-semibold text-slate-800">No favorite foods yet</p>
								<p className="mt-2 text-sm text-slate-600">
									Tap the heart icon on any food to save it here for quick access.
								</p>
								<Link
									to="/foods"
									className="mt-4 inline-block rounded-full bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
								>
									Explore foods
								</Link>
							</div>
						) : (
							<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
								{favoriteFoods.map((food) => (
									<article
										key={food.id}
										className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
									>
										<Link to={`/foods/${food.id}`} className="relative block bg-slate-50 p-4">
											<img src={food.image} alt={food.name} className="h-44 w-full object-contain transition group-hover:scale-105" />
											<span className="absolute top-3 right-3">
												<HeartButton
													isFavorited={true}
													onToggle={() => toggleFavoriteFood(food)}
													size={20}
												/>
											</span>
										</Link>
										<div className="flex h-full flex-col p-4">
											<div className="flex items-start justify-between gap-4">
												<div>
													<Link to={`/foods/${food.id}`}>
														<h2 className="text-lg font-semibold text-slate-900 hover:text-teal-700 transition">{food.name}</h2>
													</Link>
													<p className="mt-1 text-sm text-slate-500">{food.restaurantName}</p>
												</div>
												<span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700">
													${food.price.toFixed(2)}
												</span>
											</div>

											<div className="mt-3 flex items-center justify-between text-sm text-slate-500">
												<span>{food.category}</span>
												<span>{food.rating} ⭐</span>
											</div>

											<button
												type="button"
												onClick={() => addToCart(food, 1)}
												disabled={isOutOfStock(food)}
												className="mt-auto pt-3 w-full rounded-full bg-teal-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:bg-slate-300"
											>
												<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
													<path strokeLinecap="round" strokeLinejoin="round" d="M3 4h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 6M7 13l-1.2 5M17 13l1.2 5M9 20a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2z" />
												</svg>
												{isOutOfStock(food) ? "Out of stock" : "Quick Reorder"}
											</button>
										</div>
									</article>
								))}
							</div>
						)}
					</>
				)}

				{/* Favorite Restaurants Tab */}
				{activeTab === "restaurants" && (
					<>
						{favoriteRestaurants.length === 0 ? (
							<div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-12 text-center shadow-sm">
								<div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-red-50">
									<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.5">
										<path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
									</svg>
								</div>
								<p className="text-lg font-semibold text-slate-800">No favorite restaurants yet</p>
								<p className="mt-2 text-sm text-slate-600">
									Save your go-to restaurants by tapping the heart icon.
								</p>
								<Link
									to="/restaurants"
									className="mt-4 inline-block rounded-full bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
								>
									Explore restaurants
								</Link>
							</div>
						) : (
							<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
								{favoriteRestaurants.map((restaurant) => (
									<article
										key={restaurant.slug}
										className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
									>
										<Link to={`/restaurants/${restaurant.slug}`} className="relative block bg-slate-50 p-4">
											<img src={restaurant.image} alt={restaurant.name} className="h-44 w-full object-contain transition group-hover:scale-105" />
											<span className="absolute top-3 right-3">
												<HeartButton
													isFavorited={true}
													onToggle={() => toggleFavoriteRestaurant(restaurant)}
													size={20}
												/>
											</span>
										</Link>
										<div className="p-4">
											<h2 className="text-lg font-semibold text-slate-900">{restaurant.name}</h2>
											<p className="mt-2 text-sm leading-6 text-slate-600 line-clamp-2">{restaurant.description}</p>
											<div className="mt-4 flex items-center justify-between text-sm text-slate-500">
												<span>Rating {restaurant.rating} ⭐</span>
												<span>{restaurant.deliveryTime}</span>
											</div>
										</div>
									</article>
								))}
							</div>
						)}
					</>
				)}
			</main>
			<Footer />
		</div>
	);
}

export default Favorites;
