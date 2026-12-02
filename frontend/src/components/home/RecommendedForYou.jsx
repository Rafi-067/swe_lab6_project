import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/useCart";
import { useFavorites } from "../../context/useFavorites";
import { useAuth } from "../../context/useAuth";
import { getRecommendations, getUserProfile } from "../../utils/recommendationEngine";
import HeartButton from "../common/HeartButton";

/* ─── Reason tag colour map ─── */
const REASON_STYLES = {
	"Based on your orders": { bg: "#ecfdf5", color: "#065f46", icon: "🛒" },
	"Frequently browsed": { bg: "#eff6ff", color: "#1e40af", icon: "👀" },
	"Matches your favorites": { bg: "#fdf2f8", color: "#9d174d", icon: "💖" },
	"In your favorites": { bg: "#fdf2f8", color: "#9d174d", icon: "💖" },
	"Highly rated": { bg: "#fffbeb", color: "#92400e", icon: "⭐" },
	"Ordered before": { bg: "#f5f3ff", color: "#5b21b6", icon: "🔄" },
	"Top rated": { bg: "#fffbeb", color: "#92400e", icon: "🏆" },
	"You might like this": { bg: "#f0fdfa", color: "#0f766e", icon: "✨" }
};

function getReasonStyle(reason) {
	return REASON_STYLES[reason] || REASON_STYLES["You might like this"];
}

function isOutOfStock(food) {
	return Number.isFinite(Number(food.quantity)) && Number(food.quantity) <= 0;
}

/* ─── Skeleton shimmer card while loading ─── */
function SkeletonCard() {
	return (
		<div className="rec-skeleton-card" aria-hidden="true">
			<div className="rec-skeleton-img rec-shimmer" />
			<div className="rec-skeleton-body">
				<div className="rec-skeleton-line rec-shimmer" style={{ width: "75%" }} />
				<div className="rec-skeleton-line rec-shimmer" style={{ width: "50%", height: "10px" }} />
				<div className="rec-skeleton-line rec-shimmer" style={{ width: "60%", height: "10px" }} />
			</div>
		</div>
	);
}

/* ─── Main component ─── */
function RecommendedForYou({ foodItems = [] }) {
	const { addToCart } = useCart();
	const { favoriteFoods, toggleFavoriteFood, isFoodFavorited } = useFavorites();
	const { user } = useAuth();
	const [isReady, setIsReady] = useState(false);

	// Simulate a brief "thinking" delay for the AI feel
	useEffect(() => {
		const timer = setTimeout(() => setIsReady(true), 600);
		return () => clearTimeout(timer);
	}, []);

	const recommendations = useMemo(() => {
		if (!isReady || foodItems.length === 0) return [];
		return getRecommendations(foodItems, favoriteFoods, 8, user?.id);
	}, [isReady, foodItems, favoriteFoods, user?.id]);

	const profile = useMemo(() => getUserProfile(user?.id), [user?.id]);

	if (foodItems.length === 0) return null;

	return (
		<section id="recommended" className="rec-section">
			{/* ─── Section header ─── */}
			<div className="rec-header">
				<div className="rec-header-left">
					<div className="rec-ai-badge">
						<span className="rec-ai-sparkle">✨</span>
						<span>AI Picks</span>
					</div>
					<h2 className="rec-title">Recommended for You</h2>
					{profile.hasHistory && (
						<p className="rec-subtitle">
							Based on {profile.totalOrders > 0 ? `${profile.totalOrders} orders` : ""}
							{profile.totalOrders > 0 && profile.totalViews > 0 ? " · " : ""}
							{profile.totalViews > 0 ? `${profile.totalViews} items viewed` : ""}
							{profile.topCategories.length > 0 ? ` · Loves ${profile.topCategories.join(", ")}` : ""}
						</p>
					)}
					{!profile.hasHistory && (
						<p className="rec-subtitle">
							Curated picks based on popularity and ratings — personalized once you start ordering!
						</p>
					)}
				</div>
				<Link
					to="/foods"
					className="rec-see-all"
				>
					See all
				</Link>
			</div>

			{/* ─── Loading state ─── */}
			{!isReady && (
				<div className="rec-loading-container">
					<div className="rec-thinking">
						<div className="rec-thinking-dots">
							<span />
							<span />
							<span />
						</div>
						<span className="rec-thinking-text">Finding your perfect meals…</span>
					</div>
					<div className="rec-grid">
						{Array.from({ length: 4 }).map((_, i) => (
							<SkeletonCard key={i} />
						))}
					</div>
				</div>
			)}

			{/* ─── Recommendation cards ─── */}
			{isReady && recommendations.length > 0 && (
				<div className="rec-grid rec-fadein">
					{recommendations.map(({ food, reasons }, index) => (
						<article
							key={food.id}
							className="rec-card"
							style={{ animationDelay: `${index * 70}ms` }}
						>
							{/* Reason tags at top */}
							<div className="rec-reason-bar">
								{reasons.slice(0, 2).map((reason) => {
									const style = getReasonStyle(reason);
									return (
										<span
											key={reason}
											className="rec-reason-tag"
											style={{ background: style.bg, color: style.color }}
										>
											{style.icon} {reason}
										</span>
									);
								})}
							</div>

							{/* Image */}
							<Link to={`/foods/${food.id}`} className="rec-card-image-wrap">
								<img
									src={food.image}
									alt={food.name}
									className="rec-card-image"
									loading="lazy"
								/>
								<div className="rec-card-image-overlay" />
							</Link>

							{/* Heart button */}
							<div className="rec-heart-wrapper">
								<HeartButton
									isFavorited={isFoodFavorited(food.id)}
									onToggle={() => toggleFavoriteFood(food)}
								/>
							</div>

							{/* Body */}
							<div className="rec-card-body">
								<Link to={`/foods/${food.id}`}>
									<h4 className="rec-card-name">{food.name}</h4>
								</Link>
								<p className="rec-card-restaurant">{food.restaurantName}</p>
								<p className="rec-card-desc">{food.description}</p>

								<div className="rec-card-meta">
									<span className="rec-card-price">${food.price.toFixed(2)}</span>
									<span className="rec-card-rating">{food.rating} ⭐</span>
								</div>

								<button
									type="button"
									onClick={() => addToCart(food, 1)}
									disabled={isOutOfStock(food)}
									className="rec-card-btn disabled:cursor-not-allowed disabled:bg-slate-300"
								>
									{isOutOfStock(food) ? "Out of stock" : "Add to cart"}
								</button>
							</div>
						</article>
					))}
				</div>
			)}
		</section>
	);
}

export default RecommendedForYou;
