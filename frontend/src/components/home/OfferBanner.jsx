import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function getOfferLink(offer) {
	if (offer.targetType === "food") return `/foods/${offer.target.id}`;
	return `/restaurants/${offer.target.restaurantSlug}`;
}

function formatExpiry(value) {
	if (!value) return "Limited time";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "Limited time";
	return `Ends ${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}

function OfferBanner({ offers = [] }) {
	const [activeIndex, setActiveIndex] = useState(0);
	const themes = [
		{ wrapper: "border-teal-100 bg-teal-700", badge: "text-teal-700", text: "text-white", softText: "text-teal-50" },
		{ wrapper: "border-cyan-100 bg-cyan-700", badge: "text-cyan-700", text: "text-white", softText: "text-cyan-50" },
		{ wrapper: "border-emerald-100 bg-emerald-700", badge: "text-emerald-700", text: "text-white", softText: "text-emerald-50" },
		{ wrapper: "border-slate-200 bg-slate-800", badge: "text-slate-700", text: "text-white", softText: "text-slate-200" }
	];

	useEffect(() => {
		if (offers.length <= 1) return undefined;

		const timer = window.setInterval(() => {
			setActiveIndex((current) => (current + 1) % offers.length);
		}, 2500);

		return () => window.clearInterval(timer);
	}, [offers.length]);

	if (offers.length === 0) return null;

	const activeOffer = offers[activeIndex] || offers[0];
	const activeTheme = themes[activeIndex % themes.length];
	const originalPrice = Number(activeOffer.target?.price || 0);
	const discountedPrice = originalPrice > 0
		? Number((originalPrice * (1 - Number(activeOffer.discountPercentage || 0) / 100)).toFixed(2))
		: 0;

	return (
		<section className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
			<div className="mb-2 flex items-center justify-between gap-3">
				<div>
					<h2 className="text-lg font-extrabold tracking-tight text-slate-900">Today&apos;s deals</h2>
				</div>
				<Link to="/foods" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
					Browse menu
				</Link>
			</div>

			<div className={`overflow-hidden rounded-lg border shadow-sm ${activeTheme.wrapper}`}>
				<Link to={getOfferLink(activeOffer)} className={`block transition ${activeTheme.text}`}>
					<div className="grid gap-3 px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5">
						<div className="min-w-0">
							<div className="flex flex-wrap items-center gap-2">
								<span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide">
									{formatExpiry(activeOffer.expiresAt)}
								</span>
								<span className={`rounded-full bg-white px-2.5 py-0.5 text-xs font-black ${activeTheme.badge}`}>
									{activeOffer.discountPercentage}% OFF
								</span>
							</div>
							<div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
								<h3 className="text-xl font-black tracking-tight">{activeOffer.title}</h3>
								<p className={`text-sm ${activeTheme.softText}`}>
								{activeOffer.description || `Available on ${activeOffer.target.name}.`}
								</p>
							</div>
						</div>
						<div className="flex flex-wrap items-center gap-3 sm:justify-end">
							<div className="min-w-40 sm:text-right">
								<p className={`text-sm font-bold ${activeTheme.text}`}>{activeOffer.target.name}</p>
								{originalPrice > 0 ? (
									<p className={`text-sm ${activeTheme.softText}`}>
										<span className="line-through">${originalPrice.toFixed(2)}</span>
										<span className={`ml-2 text-xl font-black ${activeTheme.text}`}>${discountedPrice.toFixed(2)}</span>
									</p>
								) : (
									<p className={`text-sm font-semibold ${activeTheme.softText}`}>Restaurant offer</p>
								)}
							</div>
						</div>
					</div>
				</Link>
			</div>
		</section>
	);
}

export default OfferBanner;
