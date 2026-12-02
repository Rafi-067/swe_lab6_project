import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import PaymentModal from "../components/PaymentModal";
import { useCart } from "../context/useCart";
import { createOrder } from "../services/orderService";
import { useAuth } from "../context/useAuth";
import { recordOrder } from "../utils/recommendationEngine";
import { fetchFoods } from "../services/foodService";

function toStockMap(foods) {
	return Object.fromEntries(
		foods.map((food) => [
			food.id,
			Number.isFinite(Number(food.quantity)) ? Math.max(0, Math.floor(Number(food.quantity))) : null
		])
	);
}

function Checkout() {
	const { cartItems, subtotal, originalSubtotal, discountTotal, deliveryFee, serviceFee, total, clearCart, updateItemStock } = useCart();
	const { user } = useAuth();
	const navigate = useNavigate();
	const [showPaymentModal, setShowPaymentModal] = useState(false);
	const [isProcessing, setIsProcessing] = useState(false);
	const [isCheckingStock, setIsCheckingStock] = useState(false);
	const [error, setError] = useState("");
	const [deliveryAddress, setDeliveryAddress] = useState(user?.address || "");
	const [liveStock, setLiveStock] = useState(null);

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
	const hasStockConflict = stockConflicts.length > 0;

	const getStockMessage = (conflicts) => {
		if (conflicts.length === 0) return "";

		const firstConflict = conflicts[0];
		const availableStock = getAvailableStock(firstConflict);
		return `${firstConflict.name} has only ${availableStock} left in stock. Please update your cart quantity.`;
	};

	const handleOpenPayment = async () => {
		setError("");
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
				setError(getStockMessage(conflicts));
				return;
			}

			setShowPaymentModal(true);
		} catch {
			setShowPaymentModal(true);
		} finally {
			setIsCheckingStock(false);
		}
	};

	const handlePlaceOrder = async (selectedPayment) => {
		setError("");
		setIsProcessing(true);

		try {
			const paymentMethod = selectedPayment === "card" || selectedPayment === "upi" || selectedPayment === "wallet"
				? "ONLINE_PAYMENT"
				: "CASH_ON_DELIVERY";

			const response = await createOrder({
				deliveryAddress,
				paymentMethod,
				items: cartItems.map((item) => ({
					foodItemId: item.id,
					quantity: item.quantity
				}))
			});

			setShowPaymentModal(false);
			recordOrder(cartItems, user?.id);
			clearCart();
			navigate("/payment-done", {
				replace: true,
				state: { orderId: response.order.id }
			});
		} catch (requestError) {
			setShowPaymentModal(false);
			setError(requestError?.response?.data?.message || "Failed to place order");
		} finally {
			setIsProcessing(false);
		}
	};

	if (cartItems.length === 0) {
		return (
			<>
				<Navbar />
				<main className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
					<div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
						<p className="text-lg font-semibold text-slate-800">No items to checkout</p>
						<p className="mt-2 text-sm text-slate-600">Your cart is empty. Add items before proceeding.</p>
						<Link
							to="/cart"
							className="mt-4 inline-block rounded-full bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
						>
							Back to cart
						</Link>
					</div>
				</main>
				<Footer />
			</>
		);
	}

	return (
		<>
			<Navbar />
			<main className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
				<div className="mb-6">
					<h1 className="text-3xl font-black tracking-tight text-slate-950">Order Summary</h1>
					<p className="mt-1 text-sm text-slate-600">Review your order before confirming payment</p>
				</div>

				<section className="grid gap-6 lg:grid-cols-[1fr_340px]">
					<div className="space-y-4">
						<article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
							<label htmlFor="deliveryAddress" className="mb-1 block text-sm font-medium text-slate-700">
								Delivery Address
							</label>
							<textarea
								id="deliveryAddress"
								rows={3}
								value={deliveryAddress}
								onChange={(event) => setDeliveryAddress(event.target.value)}
								className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400"
							/>
						</article>

						{cartItems.map((item) => (
							<article
								key={item.id}
								className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[100px_1fr]"
							>
								<div className="rounded-lg bg-slate-50 p-2">
									<img src={item.image} alt={item.name} className="h-20 w-full object-contain" />
								</div>
								<div>
									<div className="flex flex-wrap items-start justify-between gap-2">
										<div>
											<h2 className="text-base font-semibold text-slate-900">{item.name}</h2>
											<p className="text-xs text-slate-500">{item.restaurantName}</p>
											{getAvailableStock(item) !== null && item.quantity > getAvailableStock(item) && (
												<p className="mt-1 text-xs font-medium text-red-600">
													Only {getAvailableStock(item)} left in stock
												</p>
											)}
										</div>
										<div className="text-right">
											{item.discountPercentage > 0 && (
												<p className="text-xs font-semibold text-slate-400 line-through">${item.originalPrice.toFixed(2)}</p>
											)}
											<p className="text-sm font-semibold text-teal-700">${item.price.toFixed(2)}</p>
											{item.discountPercentage > 0 && (
												<p className="mt-1 text-xs font-bold text-green-700">{item.discountPercentage}% off</p>
											)}
										</div>
									</div>
									<div className="mt-2 flex items-center justify-between text-sm">
										<span className="rounded-full bg-slate-100 px-2 py-1">Qty: {item.quantity}</span>
										<span className="font-semibold text-slate-900">
											${(item.price * item.quantity).toFixed(2)}
										</span>
									</div>
								</div>
							</article>
						))}
					</div>

					<aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
						<h2 className="text-lg font-bold text-slate-900">Order Total</h2>
						<div className="mt-4 space-y-2 text-sm text-slate-600">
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
								<span>Delivery</span>
								<span className="font-medium text-slate-900">${deliveryFee.toFixed(2)}</span>
							</div>
							<div className="flex items-center justify-between">
								<span>Service Fee</span>
								<span className="font-medium text-slate-900">${serviceFee.toFixed(2)}</span>
							</div>
						</div>

						<div className="mt-4 border-t border-slate-200 pt-4">
							<div className="flex items-center justify-between">
								<span className="font-semibold text-slate-900">Total</span>
								<span className="text-xl font-extrabold text-teal-700">${total.toFixed(2)}</span>
							</div>
						</div>

						<button
							onClick={handleOpenPayment}
							disabled={!deliveryAddress.trim() || isCheckingStock}
							className="mt-5 w-full rounded-full bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
						>
							{isCheckingStock ? "Checking stock..." : "Place Order"}
						</button>
						{!showPaymentModal && hasStockConflict && <p className="mt-3 text-sm text-red-600">{getStockMessage(stockConflicts)}</p>}
						{!showPaymentModal && error && <p className="mt-3 text-sm text-red-600">{error}</p>}
						<Link
							to="/cart"
							className="mt-3 inline-block w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-center text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
						>
							Back to cart
						</Link>
					</aside>
				</section>

				{showPaymentModal && (
					<PaymentModal
						total={total}
						onClose={() => setShowPaymentModal(false)}
						onConfirm={handlePlaceOrder}
						isProcessingExternal={isProcessing}
					/>
				)}
			</main>
			<Footer />
		</>
	);
}

export default Checkout;
