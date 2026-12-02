import { useState, useMemo } from "react";
import StarRatingInput from "./StarRatingInput";

/**
 * Reviews display component with summary, distribution chart, and review cards.
 *
 * Props:
 * - reviews: array of review objects
 */
function ReviewsList({ reviews = [] }) {
	const [lightboxPhoto, setLightboxPhoto] = useState(null);

	const stats = useMemo(() => {
		if (reviews.length === 0) return null;

		const total = reviews.length;
		const sum = reviews.reduce((s, r) => s + r.rating, 0);
		const average = sum / total;

		// Star distribution
		const distribution = [0, 0, 0, 0, 0]; // index 0 = 1 star, index 4 = 5 stars
		reviews.forEach((r) => {
			distribution[r.rating - 1]++;
		});

		return { total, average, distribution };
	}, [reviews]);

	const formatDate = (dateStr) => {
		const date = new Date(dateStr);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric"
		});
	};

	if (reviews.length === 0) {
		return (
			<div className="rounded-2xl border border-slate-200 bg-linear-to-br from-slate-50 to-white p-8 text-center">
				<div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-amber-50">
					<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="1.5">
						<path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
					</svg>
				</div>
				<p className="text-base font-semibold text-slate-700">No reviews yet</p>
				<p className="mt-1 text-sm text-slate-500">Be the first to share your experience!</p>
			</div>
		);
	}

	return (
		<div className="space-y-5">
			{/* Summary */}
			{stats && (
				<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
					<div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
						{/* Average */}
						<div className="text-center sm:pr-6 sm:border-r sm:border-slate-200">
							<p className="text-4xl font-black text-slate-900">{stats.average.toFixed(1)}</p>
							<StarRatingInput value={Math.round(stats.average)} readOnly size={18} />
							<p className="mt-1 text-xs text-slate-500">{stats.total} review{stats.total !== 1 ? "s" : ""}</p>
						</div>

						{/* Distribution bars */}
						<div className="flex-1 space-y-1.5 w-full">
							{[5, 4, 3, 2, 1].map((star) => {
								const count = stats.distribution[star - 1];
								const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
								return (
									<div key={star} className="flex items-center gap-2 text-sm">
										<span className="w-4 text-right text-xs font-semibold text-slate-500">{star}</span>
										<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" strokeWidth="1">
											<path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
										</svg>
										<div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
											<div
												className="h-full rounded-full transition-all duration-500 ease-out"
												style={{
													width: `${pct}%`,
													background: "linear-gradient(90deg, #f59e0b, #fbbf24)"
												}}
											/>
										</div>
										<span className="w-6 text-right text-xs text-slate-400">{count}</span>
									</div>
								);
							})}
						</div>
					</div>
				</div>
			)}

			{/* Individual Reviews */}
			<div className="space-y-4">
				{reviews.map((review) => (
					<article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm review-card">
						<div className="flex items-start justify-between gap-3">
							<div className="flex items-center gap-3">
								{/* Avatar */}
								<div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-teal-500 to-teal-700 text-sm font-bold text-white">
									{review.userName.charAt(0).toUpperCase()}
								</div>
								<div>
									<p className="text-sm font-semibold text-slate-800">{review.userName}</p>
									<p className="text-xs text-slate-400">{formatDate(review.createdAt)}</p>
									{(review.targetLabel || review.type) && (
										<p className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
											{review.targetLabel || review.type}
										</p>
									)}
								</div>
							</div>
							<StarRatingInput value={review.rating} readOnly size={16} />
						</div>

						{review.comment && (
							<p className="mt-3 text-sm leading-6 text-slate-600">{review.comment}</p>
						)}

						{/* Review Photos */}
						{review.photos && review.photos.length > 0 && (
							<div className="mt-3 flex flex-wrap gap-2">
								{review.photos.map((photo, i) => (
									<button
										key={i}
										type="button"
										onClick={() => setLightboxPhoto(photo)}
										className="review-photo-grid-item"
									>
										<img
											src={photo}
											alt={`Review photo ${i + 1}`}
											className="h-24 w-24 rounded-xl object-cover border border-slate-200 transition hover:opacity-80 cursor-pointer"
										/>
									</button>
								))}
							</div>
						)}
					</article>
				))}
			</div>

			{/* Photo Lightbox */}
			{lightboxPhoto && (
				<div
					className="review-lightbox"
					onClick={() => setLightboxPhoto(null)}
				>
					<button
						type="button"
						className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur-sm transition hover:bg-white/30"
						onClick={() => setLightboxPhoto(null)}
						aria-label="Close"
					>
						<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
							<path strokeLinecap="round" d="M18 6 6 18M6 6l12 12" />
						</svg>
					</button>
					<img
						src={lightboxPhoto}
						alt="Review photo"
						className="max-h-[85vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
						onClick={(e) => e.stopPropagation()}
					/>
				</div>
			)}
		</div>
	);
}

export default ReviewsList;
