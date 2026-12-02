import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { fetchOrderById } from "../services/orderService";

const statusToStep = {
	PENDING: 0,
	CONFIRMED: 1,
	PREPARING: 2,
	OUT_FOR_DELIVERY: 3,
	DELIVERED: 4
};

function DeliveryTracking() {
	const { orderId: routeOrderId } = useParams();
	const [order, setOrder] = useState(null);
	const [error, setError] = useState("");
	const [isLoading, setIsLoading] = useState(Boolean(routeOrderId));

	const deliverySteps = [
		{
			id: 1,
			status: "PENDING",
			title: "Order Placed",
			description: "Your order is waiting for confirmation",
			icon: "✓"
		},
		{
			id: 2,
			status: "CONFIRMED",
			title: "Order Confirmed",
			description: "Your order has been confirmed",
			icon: "✓"
		},
		{
			id: 3,
			status: "PREPARING",
			title: "Preparing Food",
			description: "Restaurant is preparing your order",
			icon: "👨‍🍳"
		},
		{
			id: 4,
			status: "OUT_FOR_DELIVERY",
			title: "Out for Delivery",
			description: "Delivery partner is on the way",
			icon: "🏍️"
		},
		{
			id: 5,
			status: "DELIVERED",
			title: "Order Delivered",
			description: "Your order has been delivered",
			icon: "🏠"
		}
	];

	useEffect(() => {
		if (!routeOrderId) {
			setIsLoading(false);
			setError("No order selected for tracking.");
			return undefined;
		}

		let isMounted = true;

		const loadOrder = async () => {
			try {
				const response = await fetchOrderById(routeOrderId);
				if (!isMounted) return;
				setOrder(response.order);
				setError("");
			} catch (requestError) {
				if (!isMounted) return;
				setError(requestError?.response?.data?.message || "Could not load order tracking");
			} finally {
				if (isMounted) {
					setIsLoading(false);
				}
			}
		};

		loadOrder();
		const pollTimer = setInterval(loadOrder, 5000);

		return () => {
			isMounted = false;
			clearInterval(pollTimer);
		};
	}, [routeOrderId]);

	const orderStatus = order?.status || "PENDING";
	const currentStep = statusToStep[orderStatus] ?? 0;
	const isCancelled = orderStatus === "CANCELLED";

	return (
		<>
			<Navbar />
			<main className="mx-auto w-full max-w-3xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
				<div className="mb-8">
					<h1 className="text-3xl font-black tracking-tight text-slate-950">Order Tracking</h1>
					<p className="mt-1 text-sm text-slate-600">Order ID: {routeOrderId || "Not selected"}</p>
					{order && <p className="mt-1 text-sm font-semibold text-teal-700">Current status: {orderStatus.replaceAll("_", " ")}</p>}
				</div>

				{isLoading && (
					<section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
						<p className="text-sm text-slate-600">Loading order status...</p>
					</section>
				)}

				{!isLoading && error && (
					<section className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center shadow-sm">
						<p className="text-sm font-semibold text-red-700">{error}</p>
						<Link to="/orders" className="mt-4 inline-block rounded-full bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white">
							Back to orders
						</Link>
					</section>
				)}

				{!isLoading && !error && (
					<>
				{/* Estimated Time */}
				<article className="mb-8 rounded-2xl border border-slate-200 bg-linear-to-r from-teal-50 to-cyan-50 p-6 shadow-sm">
					<div className="flex items-center justify-between">
						<div>
							<p className="text-sm font-semibold text-slate-600">Estimated Delivery Time</p>
							<p className="mt-1 text-3xl font-black text-teal-700">
								{isCancelled ? "Cancelled" : orderStatus === "DELIVERED" ? "Delivered" : "25-45 min"}
							</p>
						</div>
						<div className="text-5xl">🚗</div>
					</div>
				</article>

				{isCancelled && (
					<article className="mb-8 rounded-2xl border-2 border-red-200 bg-red-50 p-6 text-center shadow-sm">
						<p className="text-3xl">✕</p>
						<h2 className="mt-2 text-xl font-bold text-red-900">Order Cancelled</h2>
						<p className="mt-1 text-sm text-red-700">This order was cancelled.</p>
					</article>
				)}

				{/* Progress Timeline */}
				<section className="space-y-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
					{deliverySteps.map((step, index) => (
						<div key={step.id} className="relative">
							{/* Timeline connector */}
							{index < deliverySteps.length - 1 && (
								<div
									className={`absolute left-6 top-16 h-12 w-1 transition-all duration-500 ${
										!isCancelled && currentStep > index ? "bg-teal-600" : "bg-slate-200"
									}`}
								/>
							)}

							{/* Step item */}
							<div className="flex gap-4 pb-6">
								{/* Step indicator */}
								<div
									className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl font-bold transition-all duration-500 ${
										!isCancelled && currentStep >= index
											? "scale-110 bg-teal-600 text-white shadow-lg"
											: "scale-100 bg-slate-200 text-slate-600"
									}`}
								>
									{!isCancelled && currentStep > index ? "✓" : step.icon}
								</div>

								{/* Step content */}
								<div className={`flex-1 pt-1 transition-all ${!isCancelled && currentStep >= index ? "" : "opacity-60"}`}>
									<h3 className="font-semibold text-slate-900">{step.title}</h3>
									<p className="text-sm text-slate-600">{step.description}</p>
									{!isCancelled && currentStep >= index && (
										<p className="mt-1 text-xs font-medium text-teal-600">
											{index === currentStep && orderStatus !== "DELIVERED" ? "Current status" : "Completed"}
										</p>
									)}
								</div>
							</div>
						</div>
					))}
				</section>

				{/* Delivery Details */}
				{!isCancelled && currentStep >= 3 && (
					<article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
						<h2 className="text-lg font-bold text-slate-900">Delivery Partner</h2>
						<div className="mt-4 flex items-center justify-between">
							<div className="flex items-center gap-4">
								<div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-2xl">
									{order?.rider ? "✓" : "?"}
								</div>
								<div>
									<p className="font-semibold text-slate-900">{order?.rider?.name || "Rider not assigned yet"}</p>
									{order?.rider?.vehicle && <p className="text-sm text-slate-600">{order.rider.vehicle}</p>}
									{order?.rider?.phone && <p className="mt-1 text-xs text-teal-600">{order.rider.phone}</p>}
								</div>
							</div>
							<div className="text-right">
								{order?.rider?.phone ? (
									<a href={`tel:${order.rider.phone}`} className="rounded-full bg-teal-100 px-4 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-200">
										Call
									</a>
								) : (
									<span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-500">Waiting</span>
								)}
							</div>
						</div>
					</article>
				)}

				{/* Completed State */}
				{!isCancelled && currentStep === deliverySteps.length - 1 && (
					<article className="mt-8 rounded-2xl border-2 border-green-200 bg-green-50 p-6 shadow-sm">
						<div className="text-center">
							<p className="text-3xl">🎉</p>
							<h2 className="mt-2 text-xl font-bold text-green-900">Order Delivered!</h2>
							<p className="mt-1 text-sm text-green-700">Thank you for your order. Enjoy your meal!</p>
							<div className="mt-4 flex justify-center gap-3">
								<Link
									to="/"
									className="rounded-full bg-green-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
								>
									Order Again
								</Link>
								<Link
									to="/"
									className="rounded-full border border-green-200 bg-white px-6 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50"
								>
									Home
								</Link>
							</div>
						</div>
					</article>
				)}

				{/* Contact Support */}
				<article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
					<p className="text-sm text-slate-600">Need help?</p>
					<button className="mt-2 text-sm font-semibold text-teal-700 hover:text-teal-800">
						Contact Support
					</button>
				</article>
					</>
				)}
			</main>
			<Footer />
		</>
	);
}

export default DeliveryTracking;
