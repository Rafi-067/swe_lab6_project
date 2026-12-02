import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useCart } from "../context/useCart";
import { useFavorites } from "../context/useFavorites";
import { fetchFoodById } from "../services/foodService";
import HeartButton from "../components/common/HeartButton";
import { getFoodById } from "../data/homeData";
import { recordView } from "../utils/recommendationEngine";
import { useAuth } from "../context/useAuth";

function FoodDetails() {
	const { foodId } = useParams();
	const [food, setFood] = useState(null);
	const [notFound, setNotFound] = useState(false);
	const { addToCart } = useCart();
	const { isFoodFavorited, toggleFavoriteFood } = useFavorites();
	const { user } = useAuth();
	const [quantity, setQuantity] = useState(1);

	useEffect(() => {
		fetchFoodById(foodId)
			.then((response) => {
				setFood(response);
				setNotFound(false);
				recordView(response.id, response.category, response.restaurantName, user?.id);
			})
			.catch(() => {
				const fallbackFood = getFoodById(foodId);
				if (fallbackFood) {
					setFood(fallbackFood);
					setNotFound(false);
					recordView(fallbackFood.id, fallbackFood.category, fallbackFood.restaurantName, user?.id);
					return;
				}

				setNotFound(true);
			});
	}, [foodId, user?.id]);

	const availableStock = food && Number.isFinite(Number(food.quantity)) ? Math.max(0, Number(food.quantity)) : null;

	useEffect(() => {
		if (availableStock !== null) {
			queueMicrotask(() => {
				setQuantity((current) => Math.min(Math.max(1, current), Math.max(1, availableStock)));
			});
		}
	}, [availableStock]);

	if (notFound) {
		return <Navigate to="/not-found" replace />;
	}

	if (!food) {
		return (
			<>
				<Navbar />
				<main className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
					<p className="text-sm text-slate-600">Loading food details...</p>
				</main>
				<Footer />
			</>
		);
	}

	const increaseQuantity = () => setQuantity((current) => current + 1);
	const decreaseQuantity = () => setQuantity((current) => Math.max(1, current - 1));
	const isOutOfStock = availableStock !== null && availableStock <= 0;
	const canIncrease = availableStock === null || quantity < availableStock;

	const itemTotal = food.price * quantity;

	return (
		<>
			<Navbar />
			<main className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
				<div className="mb-5 flex items-center justify-between gap-3">
					<Link
						to="/foods"
						className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
					>
						Back to foods
					</Link>
					<Link
						to="/cart"
						className="rounded-full bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
					>
						Go to cart
					</Link>
				</div>

				<section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
					<div className="grid gap-6 p-5 md:grid-cols-2 md:items-center md:p-8">
						<div className="relative rounded-2xl bg-slate-50 p-4">
							<img src={food.image} alt={food.name} className="h-80 w-full object-contain" />
							<span className="absolute top-4 right-4">
								<HeartButton
									isFavorited={isFoodFavorited(food.id)}
									onToggle={() => toggleFavoriteFood(food)}
								/>
							</span>
						</div>

						<div>
							<p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">{food.category}</p>
							<h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">{food.name}</h1>
							<p className="mt-2 text-sm font-medium text-slate-500">{food.restaurantName}</p>
							<p className="mt-4 text-sm leading-7 text-slate-600">{food.description}</p>

							<div className="mt-5 flex items-center gap-3 text-sm text-slate-600">
								<span className="rounded-full bg-slate-100 px-3 py-1 font-medium">{food.rating} ⭐</span>
								<span className="rounded-full bg-slate-100 px-3 py-1 font-medium">Available</span>
							</div>

							<div className="mt-6 flex items-center gap-4">
								<span className="text-xl font-extrabold text-teal-700">${food.price.toFixed(2)}</span>
								<div className="flex items-center gap-2 rounded-full border border-slate-200 px-2 py-1">
									<button
										type="button"
										onClick={decreaseQuantity}
										disabled={isOutOfStock}
										className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-700"
									>
										-
									</button>
									<span className="w-8 text-center text-base font-semibold text-slate-900">{quantity}</span>
									<button
										type="button"
										onClick={() => canIncrease && increaseQuantity()}
										disabled={!canIncrease || isOutOfStock}
										className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
									>
										+
									</button>
								</div>
							</div>

							{availableStock !== null && (
								<p className={`mt-4 text-sm font-medium ${isOutOfStock ? "text-red-600" : "text-slate-600"}`}>
									{isOutOfStock ? "Out of stock" : `${availableStock} left in stock`}
								</p>
							)}
							<p className="mt-4 text-sm font-medium text-slate-600">Item total: ${itemTotal.toFixed(2)}</p>

							<button
								type="button"
								onClick={() => addToCart(food, quantity)}
								disabled={isOutOfStock || food.isAvailable === false}
								className="mt-5 w-full rounded-full bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
							>
								{isOutOfStock ? "Out of stock" : `Add ${quantity} to cart`}
							</button>
						</div>
					</div>
				</section>
			</main>
			<Footer />
		</>
	);
}

export default FoodDetails;
