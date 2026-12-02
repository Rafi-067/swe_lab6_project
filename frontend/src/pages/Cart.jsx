import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useCart } from "../context/useCart";
import { fetchFoods } from "../services/foodService";

function toStockMap(foods) {
	return Object.fromEntries(
		foods.map((food) => [
			food.id,
			Number.isFinite(Number(food.quantity)) ? Math.max(0, Math.floor(Number(food.quantity))) : null
		])
	);
}

function Cart() {
	const navigate = useNavigate();
	const {
		cartItems,
		subtotal,
		originalSubtotal,
		discountTotal,
		deliveryFee,
		serviceFee,
		total,
		updateQuantity,
		removeFromCart,
		updateItemStock
	} = useCart();
	const [liveStock, setLiveStock] = useState(null);
	const [stockMessage, setStockMessage] = useState("");
	const [isCheckingStock, setIsCheckingStock] = useState(false);

	useEffect(() => {
		let isMounted = true;

		fetchFoods()
			.then((foods) => {
				if (isMounted) {
					setLiveStock(toStockMap(foods));
				}
			})
			.catch(() => {
				if (isMounted) {
					setLiveStock(null);
				}
			});

		return () => {
			isMounted = false;
		};
	}, []);

	const getAvailableStock = useCallback((item, stockMap = liveStock) => {
		if (stockMap) {
			return stockMap[item.id] ?? 0;
		}

		return item.stock ?? null;
	}, [liveStock]);

	const stockConflicts = useMemo(
		() => cartItems.filter((item) => {
			const availableStock = getAvailableStock(item);
			return availableStock !== null && item.quantity > availableStock;
		}),
		[cartItems, getAvailableStock]
	);

	const getStockMessage = (conflicts) => {
		if (conflicts.length === 0) return "";

		const firstConflict = conflicts[0];
		const availableStock = getAvailableStock(firstConflict);
		return `${firstConflict.name} has only ${availableStock} left in stock. Please update your cart quantity.`;
	};

	const handleCheckout = async () => {
		setStockMessage("");
		setIsCheckingStock(true);

		try {
			const foods = await fetchFoods();
			const stockMap = toStockMap(foods);
			setLiveStock(stockMap);

			const conflicts = cartItems.filter((item) => {
				const availableStock = getAvailableStock(item, stockMap);
				updateItemStock(item.id, availableStock);
				return availableStock !== null && item.quantity > availableStock;
			});

			if (conflicts.length > 0) {
				setStockMessage(getStockMessage(conflicts));
				return;
			}

			navigate("/checkout");
		} catch {
			navigate("/checkout");
		} finally {
			setIsCheckingStock(false);
		}
	};

	return (
		<>
			<Navbar />
			<main className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
				<div className="mb-6 flex items-center justify-between gap-3">
					<h1 className="text-3xl font-black tracking-tight text-slate-950">Your Cart</h1>
					<Link
						to="/foods"
						className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
					>
						Add more foods
					</Link>
				</div>

				{cartItems.length === 0 ? (
					<section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
						<p className="text-lg font-semibold text-slate-800">Your cart is empty</p>
						<p className="mt-2 text-sm text-slate-600">Add some delicious foods and come back here.</p>
						<Link
							to="/foods"
							className="mt-4 inline-block rounded-full bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
						>
							Browse foods
						</Link>
					</section>
				) : (
					<section className="grid gap-6 lg:grid-cols-[1fr_340px]">
						<div className="space-y-4">
							{cartItems.map((item) => (
								<article
									key={item.id}
									className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[120px_1fr]"
								>
									<div className="rounded-xl bg-slate-50 p-2">
										<img src={item.image} alt={item.name} className="h-24 w-full object-contain" />
									</div>
									<div>
										<div className="flex flex-wrap items-start justify-between gap-3">
											<div>
												<h2 className="text-lg font-semibold text-slate-900">{item.name}</h2>
												<p className="text-sm text-slate-500">{item.restaurantName}</p>
												{getAvailableStock(item) !== null && (
													<p className={`mt-1 text-xs font-medium ${item.quantity >= getAvailableStock(item) ? "text-red-600" : "text-slate-500"}`}>
														{getAvailableStock(item) > 0 ? `${getAvailableStock(item)} left in stock` : "Out of stock"}
													</p>
												)}
											</div>
											<div className="text-right">
												{item.discountPercentage > 0 && (
													<p className="text-xs font-semibold text-slate-400 line-through">${item.originalPrice.toFixed(2)}</p>
												)}
												<p className="text-base font-semibold text-teal-700">${item.price.toFixed(2)}</p>
												{item.discountPercentage > 0 && (
													<p className="mt-1 text-xs font-bold text-green-700">{item.discountPercentage}% offer applied</p>
												)}
											</div>
										</div>

										<div className="mt-4 flex flex-wrap items-center justify-between gap-3">
											<div className="flex items-center gap-2 rounded-full border border-slate-200 px-2 py-1">
												<button
													type="button"
													onClick={() => updateQuantity(item.id, item.quantity - 1)}
													className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-700"
												>
													-
												</button>
												<span className="w-8 text-center text-base font-semibold text-slate-900">
													{item.quantity}
												</span>
												<button
													type="button"
													onClick={() => updateQuantity(item.id, item.quantity + 1)}
													disabled={getAvailableStock(item) !== null && item.quantity >= getAvailableStock(item)}
													className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
												>
													+
												</button>
											</div>

											<div className="flex items-center gap-4">
												<p className="text-sm font-semibold text-slate-700">
													${(item.price * item.quantity).toFixed(2)}
												</p>
												<button
													type="button"
													onClick={() => removeFromCart(item.id)}
													className="text-sm font-medium text-red-600 hover:text-red-700"
												>
													Remove
												</button>
											</div>
										</div>
									</div>
								</article>
							))}
						</div>

						<aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
							<h2 className="text-xl font-bold text-slate-900">Total Bill</h2>
							<div className="mt-4 space-y-3 text-sm text-slate-600">
								<div className="flex items-center justify-between">
									<span>Subtotal</span>
									<span className="font-medium text-slate-900">${subtotal.toFixed(2)}</span>
								</div>
								{discountTotal > 0 && (
									<>
										<div className="flex items-center justify-between">
											<span>Before offers</span>
											<span className="font-medium text-slate-400 line-through">${originalSubtotal.toFixed(2)}</span>
										</div>
										<div className="flex items-center justify-between text-green-700">
											<span>Offer savings</span>
											<span className="font-semibold">-${discountTotal.toFixed(2)}</span>
										</div>
									</>
								)}
								<div className="flex items-center justify-between">
									<span>Delivery Fee</span>
									<span className="font-medium text-slate-900">${deliveryFee.toFixed(2)}</span>
								</div>
								<div className="flex items-center justify-between">
									<span>Service Fee</span>
									<span className="font-medium text-slate-900">${serviceFee.toFixed(2)}</span>
								</div>
							</div>

							<div className="mt-4 border-t border-slate-200 pt-4">
								<div className="flex items-center justify-between">
									<span className="text-base font-semibold text-slate-900">Grand Total</span>
									<span className="text-xl font-extrabold text-teal-700">${total.toFixed(2)}</span>
								</div>
							</div>

							<button
								type="button"
								onClick={handleCheckout}
								disabled={isCheckingStock}
								className="mt-5 inline-block w-full rounded-full bg-teal-700 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
							>
								{isCheckingStock ? "Checking stock..." : "Checkout"}
							</button>
							{(stockMessage || stockConflicts.length > 0) && (
								<p className="mt-3 text-sm font-medium text-red-600">
									{stockMessage || getStockMessage(stockConflicts)}
								</p>
							)}
						</aside>
					</section>
				)}
			</main>
			<Footer />
		</>
	);
}

export default Cart;
