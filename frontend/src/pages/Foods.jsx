import { useEffect, useMemo, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useCart } from "../context/useCart";
import { useFavorites } from "../context/useFavorites";
import { fetchFoods } from "../services/foodService";
import { foodItems as fallbackFoodItems } from "../data/homeData";
import SearchFilterPanel, { ActiveFilterBadges } from "../components/common/SearchFilterPanel";
import HeartButton from "../components/common/HeartButton";

/** Parse "25 min" → 25 */
function parseDeliveryMinutes(str) {
	if (!str) return Infinity;
	const match = str.match(/(\d+)/);
	return match ? parseInt(match[1], 10) : Infinity;
}

function isOutOfStock(food) {
	return Number.isFinite(Number(food.quantity)) && Number(food.quantity) <= 0;
}

function Foods() {
	const { addToCart } = useCart();
	const { isFoodFavorited, toggleFavoriteFood } = useFavorites();
	const [searchParams, setSearchParams] = useSearchParams();
	const urlSearch = searchParams.get("search") || "";

	const [foodItems, setFoodItems] = useState([]);

	// ─── Filter state ───
	const [searchQuery, setSearchQuery] = useState(urlSearch);
	const [priceRange, setPriceRange] = useState([0, 100]);
	const [minRating, setMinRating] = useState(0);
	const [deliveryTime, setDeliveryTime] = useState(0);
	const [selectedCategories, setSelectedCategories] = useState([]);
	const [dietType, setDietType] = useState("all");
	const [selectedRestaurant, setSelectedRestaurant] = useState("");
	const [sortBy, setSortBy] = useState("relevance");

	// Sync search query to URL
	useEffect(() => {
		if (searchQuery) {
			setSearchParams({ search: searchQuery }, { replace: true });
		} else if (searchParams.has("search")) {
			setSearchParams({}, { replace: true });
		}
	}, [searchQuery, searchParams, setSearchParams]);

	// Sync URL → local state when user navigates from Navbar
	useEffect(() => {
		setSearchQuery(urlSearch);
	}, [urlSearch]);

	// Fetch foods
	useEffect(() => {
		fetchFoods()
			.then((foods) => setFoodItems(foods))
			.catch(() => setFoodItems(fallbackFoodItems));
	}, []);

	// Computed: all unique categories
	const allCategories = useMemo(() => {
		const cats = [...new Set(foodItems.filter((f) => f.isAvailable).map((f) => f.category))];
		return cats.sort();
	}, [foodItems]);

	// Computed: all unique restaurant names
	const allRestaurants = useMemo(() => {
		const names = [...new Set(foodItems.filter((f) => f.isAvailable).map((f) => f.restaurantName))];
		return names.sort();
	}, [foodItems]);

	// Computed: price boundaries
	const priceMin = useMemo(() => {
		const prices = foodItems.filter((f) => f.isAvailable).map((f) => f.price);
		return prices.length ? Math.floor(Math.min(...prices)) : 0;
	}, [foodItems]);

	const priceMax = useMemo(() => {
		const prices = foodItems.filter((f) => f.isAvailable).map((f) => f.price);
		return prices.length ? Math.ceil(Math.max(...prices)) : 100;
	}, [foodItems]);

	// Initialize price range to data bounds once loaded
	useEffect(() => {
		if (foodItems.length > 0) {
			setPriceRange([priceMin, priceMax]);
		}
	}, [priceMin, priceMax, foodItems.length]);

	// ─── Filter logic ───
	const filteredFoods = useMemo(() => {
		let foods = foodItems.filter((food) => food.isAvailable);

		// Text search
		if (searchQuery) {
			const q = searchQuery.toLowerCase();
			foods = foods.filter(
				(food) =>
					food.name.toLowerCase().includes(q) ||
					food.description.toLowerCase().includes(q) ||
					food.category.toLowerCase().includes(q) ||
					food.restaurantName.toLowerCase().includes(q)
			);
		}

		// Restaurant
		if (selectedRestaurant) {
			foods = foods.filter((food) => food.restaurantName === selectedRestaurant);
		}

		// Price
		foods = foods.filter((food) => food.price >= priceRange[0] && food.price <= priceRange[1]);

		// Rating
		if (minRating > 0) {
			foods = foods.filter((food) => food.rating >= minRating);
		}

		// Delivery time
		if (deliveryTime > 0) {
			foods = foods.filter((food) => parseDeliveryMinutes(food.deliveryTime) <= deliveryTime);
		}

		// Category
		if (selectedCategories.length > 0) {
			foods = foods.filter((food) => selectedCategories.includes(food.category));
		}

		// Diet type
		if (dietType === "veg") {
			foods = foods.filter((food) => food.isVegetarian);
		} else if (dietType === "nonveg") {
			foods = foods.filter((food) => !food.isVegetarian);
		}

		// Sort
		switch (sortBy) {
			case "price-asc":
				foods = [...foods].sort((a, b) => a.price - b.price);
				break;
			case "price-desc":
				foods = [...foods].sort((a, b) => b.price - a.price);
				break;
			case "rating":
				foods = [...foods].sort((a, b) => b.rating - a.rating);
				break;
			case "name":
				foods = [...foods].sort((a, b) => a.name.localeCompare(b.name));
				break;
			default:
				break;
		}

		return foods;
	}, [foodItems, searchQuery, selectedRestaurant, priceRange, minRating, deliveryTime, selectedCategories, dietType, sortBy]);

	// ─── Filter callbacks ───
	const handleCategoryToggle = useCallback((cat) => {
		setSelectedCategories((prev) =>
			prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
		);
	}, []);

	const activeFilterCount = useMemo(() => {
		let count = 0;
		if (searchQuery) count++;
		if (selectedRestaurant) count++;
		if (priceRange[0] > priceMin || priceRange[1] < priceMax) count++;
		if (minRating > 0) count++;
		if (deliveryTime > 0) count++;
		if (selectedCategories.length > 0) count += selectedCategories.length;
		if (dietType !== "all") count++;
		return count;
	}, [searchQuery, selectedRestaurant, priceRange, priceMin, priceMax, minRating, deliveryTime, selectedCategories, dietType]);

	const handleClearAll = useCallback(() => {
		setSearchQuery("");
		setPriceRange([priceMin, priceMax]);
		setMinRating(0);
		setDeliveryTime(0);
		setSelectedCategories([]);
		setDietType("all");
		setSelectedRestaurant("");
		setSortBy("relevance");
	}, [priceMin, priceMax]);

	const filterProps = {
		searchQuery,
		onSearchChange: setSearchQuery,
		priceRange,
		onPriceRangeChange: setPriceRange,
		priceMin,
		priceMax,
		minRating,
		onMinRatingChange: setMinRating,
		deliveryTime,
		onDeliveryTimeChange: setDeliveryTime,
		selectedCategories,
		onCategoryToggle: handleCategoryToggle,
		allCategories,
		dietType,
		onDietTypeChange: setDietType,
		allRestaurants,
		selectedRestaurant,
		onRestaurantChange: setSelectedRestaurant,
		onClearAll: handleClearAll,
		activeFilterCount
	};

	return (
		<>
			<Navbar />
			<main className="mx-auto w-full max-w-7xl pb-10 pt-6">
				{/* Page header */}
				<div className="mb-6 flex items-center justify-between gap-3">
					<div>
						<h1 className="text-3xl font-black tracking-tight text-slate-950">
							{searchQuery ? `Results for "${searchQuery}"` : "All Foods"}
						</h1>
						<p className="mt-1 text-sm text-slate-600">
							{searchQuery
								? `Found ${filteredFoods.length} result${filteredFoods.length !== 1 ? "s" : ""}`
								: `Browse ${filteredFoods.length} available menu items.`}
						</p>
					</div>
					<Link
						to="/"
						className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
					>
						Back home
					</Link>
				</div>

				{/* Sidebar + Grid layout */}
				<div className="flex gap-6 items-start">
					<SearchFilterPanel {...filterProps} />

					<div className="flex-1 min-w-0">
						{/* Sort bar + active filters */}
						<div className="mb-4 space-y-3">
							<div className="flex items-center justify-between gap-3">
								<p className="text-sm text-slate-500">
									<span className="font-semibold text-slate-700">{filteredFoods.length}</span>{" "}
									{filteredFoods.length === 1 ? "item" : "items"} found
								</p>
								<select
									id="sort-foods"
									value={sortBy}
									onChange={(e) => setSortBy(e.target.value)}
									className="sort-select rounded-xl border border-slate-200 bg-white py-2 pl-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
								>
									<option value="relevance">Sort: Relevance</option>
									<option value="price-asc">Price: Low → High</option>
									<option value="price-desc">Price: High → Low</option>
									<option value="rating">Rating: Best First</option>
									<option value="name">Name: A → Z</option>
								</select>
							</div>

							<ActiveFilterBadges {...filterProps} />
						</div>

						{/* Food grid */}
						{filteredFoods.length === 0 ? (
							<div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
								<div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-slate-50">
									<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-slate-300">
										<circle cx="11" cy="11" r="7" />
										<path strokeLinecap="round" d="m20 20-3.5-3.5" />
									</svg>
								</div>
								<p className="text-lg font-semibold text-slate-800">No foods found</p>
								<p className="mt-2 text-sm text-slate-600">
									Try adjusting your filters or search query.
								</p>
								<button
									type="button"
									onClick={handleClearAll}
									className="mt-4 inline-block rounded-full bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
								>
									Clear all filters
								</button>
							</div>
						) : (
							<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
								{filteredFoods.map((food) => (
									<article
										key={food.id}
										className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
									>
										<Link to={`/foods/${food.id}`} className="relative block bg-slate-50 p-4">
											<img src={food.image} alt={food.name} className="h-44 w-full object-contain transition group-hover:scale-105" />
											{/* Veg/NonVeg indicator */}
											<span
												className="absolute top-3 left-3"
												title={food.isVegetarian ? "Vegetarian" : "Non-Vegetarian"}
											>
												<span className={food.isVegetarian ? "veg-dot" : "nonveg-dot"} />
											</span>
											<span className="absolute top-3 right-3">
												<HeartButton
													isFavorited={isFoodFavorited(food.id)}
													onToggle={() => toggleFavoriteFood(food)}
													size={18}
												/>
											</span>
											{/* Delivery time badge */}
											{food.deliveryTime && (
												<span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-slate-600 shadow-sm backdrop-blur-sm">
													🕐 {food.deliveryTime}
												</span>
											)}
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

											<p className="mt-3 text-sm leading-6 text-slate-600 line-clamp-2">{food.description}</p>
											<div className="mt-4 mb-3 flex items-center justify-between text-sm text-slate-500">
												<span className="flex items-center gap-1">
													<span className={food.isVegetarian ? "veg-dot" : "nonveg-dot"} />
													{food.category}
												</span>
												<span>{food.rating} ⭐</span>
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
						)}
					</div>
				</div>
			</main>
			<Footer />
		</>
	);
}

export default Foods;
