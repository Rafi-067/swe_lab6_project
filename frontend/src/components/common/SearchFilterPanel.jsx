import { useState, useRef, useEffect } from "react";

/**
 * SVG icon components used throughout the filter panel.
 */
const SearchIcon = () => (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-slate-400">
		<circle cx="11" cy="11" r="7" />
		<path strokeLinecap="round" d="m20 20-3.5-3.5" />
	</svg>
);

const CloseIcon = ({ size = 16 }) => (
	<svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
		<path strokeLinecap="round" d="M18 6 6 18M6 6l12 12" />
	</svg>
);

const FilterIcon = () => (
	<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
		<path strokeLinecap="round" d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
	</svg>
);

/**
 * Dual-thumb price range slider.
 */
function PriceRangeSlider({ min, max, value, onChange }) {
	const left = ((value[0] - min) / (max - min)) * 100;
	const right = ((value[1] - min) / (max - min)) * 100;

	return (
		<div className="pt-2 pb-1">
			<div className="flex items-center justify-between mb-3">
				<span className="text-sm font-semibold text-teal-700">${value[0].toFixed(0)}</span>
				<span className="text-xs text-slate-400">to</span>
				<span className="text-sm font-semibold text-teal-700">${value[1].toFixed(0)}</span>
			</div>
			<div className="range-slider-track">
				<div
					className="range-slider-fill"
					style={{ left: `${left}%`, width: `${right - left}%` }}
				/>
				<input
					type="range"
					className="range-slider-input"
					min={min}
					max={max}
					step={1}
					value={value[0]}
					onChange={(e) => {
						const v = Math.min(Number(e.target.value), value[1] - 1);
						onChange([v, value[1]]);
					}}
					aria-label="Minimum price"
				/>
				<input
					type="range"
					className="range-slider-input"
					min={min}
					max={max}
					step={1}
					value={value[1]}
					onChange={(e) => {
						const v = Math.max(Number(e.target.value), value[0] + 1);
						onChange([value[0], v]);
					}}
					aria-label="Maximum price"
				/>
			</div>
			<div className="flex justify-between mt-1.5">
				<span className="text-[11px] text-slate-400">${min}</span>
				<span className="text-[11px] text-slate-400">${max}</span>
			</div>
		</div>
	);
}

/**
 * The main filter content — shared by desktop sidebar and mobile drawer.
 */
function FilterContent({
	searchQuery,
	onSearchChange,
	priceRange,
	onPriceRangeChange,
	priceMin,
	priceMax,
	minRating,
	onMinRatingChange,
	deliveryTime,
	onDeliveryTimeChange,
	selectedCategories,
	onCategoryToggle,
	allCategories,
	dietType,
	onDietTypeChange,
	allRestaurants,
	selectedRestaurant,
	onRestaurantChange,
	onClearAll,
	activeFilterCount
}) {
	const searchInputRef = useRef(null);

	const ratingOptions = [
		{ label: "4+ ⭐", value: 4 },
		{ label: "3+ ⭐", value: 3 },
		{ label: "2+ ⭐", value: 2 },
		{ label: "Any", value: 0 }
	];

	const deliveryOptions = [
		{ label: "Under 25 min", value: 25 },
		{ label: "Under 30 min", value: 30 },
		{ label: "Under 35 min", value: 35 },
		{ label: "Any", value: 0 }
	];

	const dietOptions = [
		{ label: "All", value: "all" },
		{ label: "🟢 Veg", value: "veg" },
		{ label: "🔴 Non-Veg", value: "nonveg" }
	];

	return (
		<div className="space-y-0">
			{/* Header */}
			<div className="flex items-center justify-between mb-4">
				<div className="flex items-center gap-2">
					<div className="grid h-8 w-8 place-items-center rounded-lg bg-teal-50">
						<FilterIcon />
					</div>
					<h3 className="text-base font-bold text-slate-800">Filters</h3>
					{activeFilterCount > 0 && (
						<span className="rounded-full bg-teal-700 px-2 py-0.5 text-[11px] font-bold text-white">
							{activeFilterCount}
						</span>
					)}
				</div>
				{activeFilterCount > 0 && (
					<button
						type="button"
						onClick={onClearAll}
						className="text-xs font-semibold text-red-500 hover:text-red-700 transition"
					>
						Clear all
					</button>
				)}
			</div>

			{/* Search */}
			<div className="filter-section">
				<label htmlFor="filter-search" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
					Search
				</label>
				<div className="relative">
					<span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
						<SearchIcon />
					</span>
					<input
						ref={searchInputRef}
						id="filter-search"
						type="text"
						placeholder="Food name or restaurant..."
						value={searchQuery}
						onChange={(e) => onSearchChange(e.target.value)}
						className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
					/>
					{searchQuery && (
						<button
							type="button"
							onClick={() => { onSearchChange(""); searchInputRef.current?.focus(); }}
							className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
						>
							<CloseIcon size={14} />
						</button>
					)}
				</div>
			</div>

			{/* Restaurant */}
			<div className="filter-section">
				<label htmlFor="filter-restaurant" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
					Restaurant
				</label>
				<select
					id="filter-restaurant"
					value={selectedRestaurant}
					onChange={(e) => onRestaurantChange(e.target.value)}
					className="sort-select w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
				>
					<option value="">All restaurants</option>
					{allRestaurants.map((r) => (
						<option key={r} value={r}>{r}</option>
					))}
				</select>
			</div>

			{/* Price Range */}
			<div className="filter-section">
				<p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Price Range</p>
				<PriceRangeSlider
					min={priceMin}
					max={priceMax}
					value={priceRange}
					onChange={onPriceRangeChange}
				/>
			</div>

			{/* Rating */}
			<div className="filter-section">
				<p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Rating</p>
				<div className="flex flex-wrap gap-2">
					{ratingOptions.map((opt) => (
						<button
							key={opt.value}
							type="button"
							onClick={() => onMinRatingChange(opt.value)}
							className={`rating-btn ${minRating === opt.value ? "active" : ""}`}
						>
							{opt.label}
						</button>
					))}
				</div>
			</div>

			{/* Delivery Time */}
			<div className="filter-section">
				<p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Delivery Time</p>
				<div className="flex flex-wrap gap-2">
					{deliveryOptions.map((opt) => (
						<button
							key={opt.value}
							type="button"
							onClick={() => onDeliveryTimeChange(opt.value)}
							className={`filter-chip ${deliveryTime === opt.value ? "active" : ""}`}
						>
							{opt.label}
						</button>
					))}
				</div>
			</div>

			{/* Category */}
			<div className="filter-section">
				<p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Category</p>
				<div className="flex flex-wrap gap-2">
					{allCategories.map((cat) => (
						<button
							key={cat}
							type="button"
							onClick={() => onCategoryToggle(cat)}
							className={`filter-chip ${selectedCategories.includes(cat) ? "active" : ""}`}
						>
							{cat}
						</button>
					))}
				</div>
			</div>

			{/* Diet Type */}
			<div className="filter-section">
				<p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Diet Type</p>
				<div className="flex flex-wrap gap-2">
					{dietOptions.map((opt) => (
						<button
							key={opt.value}
							type="button"
							onClick={() => onDietTypeChange(opt.value)}
							className={`filter-chip ${dietType === opt.value ? "active" : ""}`}
						>
							{opt.label}
						</button>
					))}
				</div>
			</div>
		</div>
	);
}

/**
 * Active filter badges shown above the results grid.
 */
export function ActiveFilterBadges({
	searchQuery,
	priceRange,
	priceMin,
	priceMax,
	minRating,
	deliveryTime,
	selectedCategories,
	dietType,
	selectedRestaurant,
	onSearchChange,
	onPriceRangeChange,
	onMinRatingChange,
	onDeliveryTimeChange,
	onCategoryToggle,
	onDietTypeChange,
	onRestaurantChange,
	onClearAll
}) {
	const badges = [];

	if (searchQuery) {
		badges.push({ label: `"${searchQuery}"`, onRemove: () => onSearchChange("") });
	}
	if (selectedRestaurant) {
		badges.push({ label: selectedRestaurant, onRemove: () => onRestaurantChange("") });
	}
	if (priceRange[0] > priceMin || priceRange[1] < priceMax) {
		badges.push({ label: `$${priceRange[0]}–$${priceRange[1]}`, onRemove: () => onPriceRangeChange([priceMin, priceMax]) });
	}
	if (minRating > 0) {
		badges.push({ label: `${minRating}+ ⭐`, onRemove: () => onMinRatingChange(0) });
	}
	if (deliveryTime > 0) {
		badges.push({ label: `< ${deliveryTime} min`, onRemove: () => onDeliveryTimeChange(0) });
	}
	selectedCategories.forEach((cat) => {
		badges.push({ label: cat, onRemove: () => onCategoryToggle(cat) });
	});
	if (dietType !== "all") {
		badges.push({ label: dietType === "veg" ? "Vegetarian" : "Non-Veg", onRemove: () => onDietTypeChange("all") });
	}

	if (badges.length === 0) return null;

	return (
		<div className="flex flex-wrap items-center gap-2">
			{badges.map((badge, i) => (
				<span key={i} className="active-filter-badge">
					{badge.label}
					<button type="button" onClick={badge.onRemove} aria-label={`Remove ${badge.label} filter`}>✕</button>
				</span>
			))}
			{badges.length > 1 && (
				<button
					type="button"
					onClick={onClearAll}
					className="text-xs font-semibold text-red-500 hover:text-red-700 ml-1 transition"
				>
					Clear all
				</button>
			)}
		</div>
	);
}

/**
 * Main SearchFilterPanel — renders as sticky sidebar on desktop, drawer on mobile.
 */
function SearchFilterPanel(props) {
	const [mobileOpen, setMobileOpen] = useState(false);

	// Close drawer on escape
	useEffect(() => {
		if (!mobileOpen) return;
		const handler = (e) => { if (e.key === "Escape") setMobileOpen(false); };
		document.addEventListener("keydown", handler);
		return () => document.removeEventListener("keydown", handler);
	}, [mobileOpen]);

	// Prevent scroll when drawer is open
	useEffect(() => {
		if (mobileOpen) {
			document.body.style.overflow = "hidden";
		} else {
			document.body.style.overflow = "";
		}
		return () => { document.body.style.overflow = ""; };
	}, [mobileOpen]);

	return (
		<>
			{/* Desktop sidebar */}
			<aside className="hidden lg:block w-72 shrink-0">
				<div className="filter-panel sticky top-20 rounded-2xl p-5 shadow-lg overflow-y-auto" style={{ maxHeight: "calc(100vh - 6rem)" }}>
					<FilterContent {...props} />
				</div>
			</aside>

			{/* Mobile toggle button */}
			<button
				type="button"
				onClick={() => setMobileOpen(true)}
				className="lg:hidden fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-xl transition hover:bg-teal-800 hover:scale-105"
				style={{ boxShadow: "0 8px 30px rgba(15, 118, 110, 0.35)" }}
			>
				<FilterIcon />
				Filters
				{props.activeFilterCount > 0 && (
					<span className="ml-1 rounded-full bg-white px-1.5 py-0.5 text-[11px] font-bold text-teal-700 leading-tight">
						{props.activeFilterCount}
					</span>
				)}
			</button>

			{/* Mobile drawer */}
			{mobileOpen && (
				<>
					<div className="filter-overlay" onClick={() => setMobileOpen(false)} />
					<div className="filter-drawer p-6">
						<div className="flex items-center justify-between mb-4">
							<h3 className="text-lg font-bold text-slate-800">Filters</h3>
							<button
								type="button"
								onClick={() => setMobileOpen(false)}
								className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition"
							>
								<CloseIcon size={16} />
							</button>
						</div>
						<FilterContent {...props} />
						<button
							type="button"
							onClick={() => setMobileOpen(false)}
							className="mt-5 w-full rounded-full bg-teal-700 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
						>
							Show results
						</button>
					</div>
				</>
			)}
		</>
	);
}

export default SearchFilterPanel;
